const User = require('../database/models/User');
const UserMapper = require('../../core/services/mapping/userMapper');

class UserRepository {
  async getByUsername(username) {
    try {
      const user = await User.findOne({ username }).lean();
      return user ? UserMapper.toDomain(user) : null;
    } catch (error) {
      throw new Error(`Error obteniendo usuario por username: ${error.message}`);
    }
  }

  async getByEmail(email) {
    try {
      const user = await User.findOne({ email }).lean();
      return user ? UserMapper.toDomain(user) : null;
    } catch (error) {
      throw new Error(`Error obteniendo usuario por email: ${error.message}`);
    }
  }

  async create(userData) {
    try {
      const user = new User(userData);
      const savedUser = await user.save();
      return UserMapper.toDomain(savedUser.toObject());
    } catch (error) {
      if (error.code === 11000) {
        const field = Object.keys(error.keyPattern)[0];
        throw new Error(`Usuario con este ${field} ya existe`);
      }
      throw new Error(`Error creando usuario: ${error.message}`);
    }
  }

  async getById(id) {
    try {
      const user = await User.findById(id).lean();
      return user ? UserMapper.toDomain(user) : null;
    } catch (error) {
      throw new Error(`Error obteniendo usuario por ID: ${error.message}`);
    }
  }

  async update(id, updateData) {
    try {
      // Usar $set para actualizar solo los campos especificados sin afectar los demás
      const user = await User.findByIdAndUpdate(
        id,
        { 
          $set: { 
            ...updateData, 
            lastModifiedDate: new Date() 
          } 
        },
        { new: true, runValidators: true }
      ).lean();

      if (!user) {
        throw new Error('Usuario no encontrado');
      }

      return UserMapper.toDomain(user);
    } catch (error) {
      if (error.code === 11000) {
        const field = Object.keys(error.keyPattern)[0];
        throw new Error(`Usuario con este ${field} ya existe`);
      }
      throw new Error(`Error actualizando usuario: ${error.message}`);
    }
  }

  async delete(id) {
    try {
      const user = await User.findByIdAndDelete(id);
      if (!user) {
        throw new Error('Usuario no encontrado');
      }
      return true;
    } catch (error) {
      throw new Error(`Error eliminando usuario: ${error.message}`);
    }
  }

  async getAll(pageSize = 10, lastVisible = null) {
    try {
      let query = User.find().sort({ createdDate: -1 }).limit(pageSize);

      if (lastVisible) {
        query = query.where('_id').lt(lastVisible);
      }

      const users = await query.lean();
      const lastDoc = users[users.length - 1];

      return {
        users: users.map(user => UserMapper.toDomain(user)),
        lastVisible: lastDoc ? lastDoc._id : null
      };
    } catch (error) {
      throw new Error(`Error obteniendo usuarios: ${error.message}`);
    }
  }

  /**
   * Obtener todos los usuarios para exportación (sin paginación)
   * @param {Object} filters - Filtros opcionales (isActive, role, etc.)
   * @returns {Promise<Array>} - Array de usuarios
   */
  async getAllForExport(filters = {}) {
    try {
      const query = {};
      
      // Aplicar filtros si existen
      if (filters.isActive !== undefined) {
        query.isActive = filters.isActive;
      }
      
      if (filters.role) {
        query.role = filters.role;
      }
      
      // Por defecto, solo usuarios activos
      if (!filters.includeInactive) {
        query.isActive = true;
      }
      
      const users = await User.find(query)
        .sort({ createdDate: -1 })
        .lean();
      
      return users;
    } catch (error) {
      throw new Error(`Error obteniendo usuarios para exportación: ${error.message}`);
    }
  }

  async getDocSnapshotById(id) {
    try {
      const user = await User.findById(id).lean();
      return user ? { id: user._id, ...user } : null;
    } catch (error) {
      throw new Error(`Error obteniendo snapshot de usuario: ${error.message}`);
    }
  }

  async count() {
    try {
      return await User.countDocuments();
    } catch (error) {
      throw new Error(`Error contando usuarios: ${error.message}`);
    }
  }

  /**
   * Obtener usuarios creados antes de una fecha (para estadísticas)
   * @param {Date} date - Fecha límite
   * @returns {Promise<Array>} - Array de usuarios
   */
  async getCreatedBefore(date) {
    try {
      const users = await User.find({
        createdDate: { $lte: new Date(date) }
      })
        .sort({ createdDate: -1 })
        .lean();
      
      return users.map(user => UserMapper.toDomain(user));
    } catch (error) {
      throw new Error(`Error obteniendo usuarios creados antes de fecha: ${error.message}`);
    }
  }

  /**
   * Obtener solo usuarios activos (para predicciones)
   * @returns {Promise<Array>} - Array de usuarios activos
   */
  async getActiveUsers() {
    try {
      const users = await User.find({ isActive: true })
        .sort({ createdDate: -1 })
        .lean();
      
      return users.map(user => UserMapper.toDomain(user));
    } catch (error) {
      throw new Error(`Error obteniendo usuarios activos: ${error.message}`);
    }
  }

  async existsByUsername(username) {
    try {
      const count = await User.countDocuments({ username });
      return count > 0;
    } catch (error) {
      throw new Error(`Error verificando existencia de username: ${error.message}`);
    }
  }

  async existsByEmail(email) {
    try {
      const count = await User.countDocuments({ email });
      return count > 0;
    } catch (error) {
      throw new Error(`Error verificando existencia de email: ${error.message}`);
    }
  }

  async countByStatus(isActive) {
    try {
      return await User.countDocuments({ isActive });
    } catch (error) {
      throw new Error(`Error contando usuarios por estado: ${error.message}`);
    }
  }

  async countByRole(role) {
    try {
      return await User.countDocuments({ role });
    } catch (error) {
      throw new Error(`Error contando usuarios por rol: ${error.message}`);
    }
  }

  async countByDateRange(startDate, endDate) {
    try {
      return await User.countDocuments({
        createdDate: {
          $gte: startDate,
          $lte: endDate
        }
      });
    } catch (error) {
      throw new Error(`Error contando usuarios por rango de fecha: ${error.message}`);
    }
  }

  async getStatsAggregation() {
    try {
      const now = new Date();
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay()); // Domingo
      startOfWeek.setHours(0, 0, 0, 0);

      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      startOfMonth.setHours(0, 0, 0, 0);

      const pipeline = [
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            active: {
              $sum: {
                $cond: [{ $eq: ['$isActive', true] }, 1, 0]
              }
            },
            inactive: {
              $sum: {
                $cond: [{ $eq: ['$isActive', false] }, 1, 0]
              }
            },
            admins: {
              $sum: {
                $cond: [{ $eq: ['$role', 'ADMIN'] }, 1, 0]
              }
            },
            users: {
              $sum: {
                $cond: [{ $eq: ['$role', 'USER'] }, 1, 0]
              }
            },
            devices: {
              $sum: {
                $cond: [{ $eq: ['$role', 'DEVICE'] }, 1, 0]
              }
            },
            newThisWeek: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $gte: ['$createdDate', startOfWeek] },
                      { $lte: ['$createdDate', now] }
                    ]
                  },
                  1,
                  0
                ]
              }
            },
            newThisMonth: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $gte: ['$createdDate', startOfMonth] },
                      { $lte: ['$createdDate', now] }
                    ]
                  },
                  1,
                  0
                ]
              }
            }
          }
        }
      ];

      const result = await User.aggregate(pipeline);
      
      if (result.length === 0) {
        return {
          total: 0,
          active: 0,
          inactive: 0,
          admins: 0,
          users: 0,
          devices: 0,
          newThisWeek: 0,
          newThisMonth: 0
        };
      }

      return result[0];
    } catch (error) {
      throw new Error(`Error obteniendo estadísticas agregadas: ${error.message}`);
    }
  }

  async updatePassword(userId, hashedPassword) {
    try {
      console.log(`🔐 UserRepository.updatePassword: Actualizando contraseña para usuario: ${userId}`);
      
      const updatedUser = await User.findByIdAndUpdate(
        userId,
        { $set: { password: hashedPassword } },
        { new: true }
      ).lean();

      if (!updatedUser) {
        throw new Error('Usuario no encontrado');
      }

      console.log(`✅ UserRepository.updatePassword: Contraseña actualizada en BD`);
      return UserMapper.toDomain(updatedUser);
    } catch (error) {
      console.error(`❌ UserRepository.updatePassword: Error - ${error.message}`);
      throw new Error(`Error actualizando contraseña: ${error.message}`);
    }
  }

  async findById(userId) {
    try {
      // findById devuelve el password también (no usar lean() aquí para tener el objeto completo)
      const user = await User.findById(userId);
      if (!user) {
        return null;
      }
      // Convertir a objeto para incluir password
      return user.toObject();
    } catch (error) {
      throw new Error(`Error buscando usuario por ID: ${error.message}`);
    }
  }

  /**
   * Actualizar solo la contraseña de un usuario
   */
  async updatePassword(userId, hashedPassword) {
    try {
      const user = await User.findByIdAndUpdate(
        userId,
        { 
          $set: { 
            password: hashedPassword,
            lastModifiedDate: new Date()
          }
        },
        { new: true }
      );
      
      if (!user) {
        throw new Error('Usuario no encontrado');
      }
      
      return user.toObject();
    } catch (error) {
      throw new Error(`Error actualizando contraseña: ${error.message}`);
    }
  }

  /**
   * Buscar usuario por email (alias de getByEmail para compatibilidad)
   */
  async findByEmail(email) {
    return this.getByEmail(email);
  }

  /**
   * Obtener usuarios creados entre dos fechas
   * @param {Date} startDate
   * @param {Date} endDate
   * @returns {Promise<Array>}
   */
  async getCreatedBetween(startDate, endDate) {
    try {
      const users = await User.find({
        createdAt: { $gte: startDate, $lt: endDate }
      }).lean();
      
      return users;
    } catch (error) {
      throw new Error(`Error obteniendo usuarios creados entre fechas: ${error.message}`);
    }
  }
}

module.exports = UserRepository;