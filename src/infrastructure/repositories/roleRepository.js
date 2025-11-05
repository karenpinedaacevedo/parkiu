const Role = require('../database/models/Role');

class RoleRepository {
  /**
   * Obtener todos los roles con filtros opcionales
   */
  async getAll(filters = {}) {
    try {
      const roles = await Role.find(filters)
        .sort({ level: 1, order: 1 })
        .lean();
      
      return roles;
    } catch (error) {
      throw new Error(`Error obteniendo roles: ${error.message}`);
    }
  }

  /**
   * Obtener un rol por código
   */
  async getByCode(code) {
    try {
      const role = await Role.findOne({ code, isActive: true }).lean();
      return role;
    } catch (error) {
      throw new Error(`Error obteniendo rol por código: ${error.message}`);
    }
  }

  /**
   * Obtener un rol por ID
   */
  async getById(id) {
    try {
      const role = await Role.findById(id).lean();
      return role;
    } catch (error) {
      throw new Error(`Error obteniendo rol por ID: ${error.message}`);
    }
  }

  /**
   * Crear un nuevo rol
   */
  async create(roleData) {
    try {
      const role = await Role.create(roleData);
      return role.toObject();
    } catch (error) {
      throw new Error(`Error creando rol: ${error.message}`);
    }
  }

  /**
   * Actualizar un rol por código
   */
  async updateByCode(code, updateData) {
    try {
      const role = await Role.findOneAndUpdate(
        { code },
        updateData,
        { new: true, runValidators: true }
      ).lean();

      return role;
    } catch (error) {
      throw new Error(`Error actualizando rol: ${error.message}`);
    }
  }

  /**
   * Actualizar un rol por ID
   */
  async updateById(id, updateData) {
    try {
      const role = await Role.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      ).lean();

      return role;
    } catch (error) {
      throw new Error(`Error actualizando rol: ${error.message}`);
    }
  }

  /**
   * Eliminar un rol por código
   */
  async deleteByCode(code) {
    try {
      const result = await Role.deleteOne({ code, isSystem: false });
      return result.deletedCount > 0;
    } catch (error) {
      throw new Error(`Error eliminando rol: ${error.message}`);
    }
  }

  /**
   * Eliminar un rol por ID
   */
  async deleteById(id) {
    try {
      const result = await Role.deleteOne({ _id: id, isSystem: false });
      return result.deletedCount > 0;
    } catch (error) {
      throw new Error(`Error eliminando rol: ${error.message}`);
    }
  }

  /**
   * Verificar si un código de rol existe
   */
  async existsByCode(code) {
    try {
      const count = await Role.countDocuments({ code });
      return count > 0;
    } catch (error) {
      throw new Error(`Error verificando existencia de rol: ${error.message}`);
    }
  }

  /**
   * Contar roles con filtros
   */
  async count(filters = {}) {
    try {
      return await Role.countDocuments(filters);
    } catch (error) {
      throw new Error(`Error contando roles: ${error.message}`);
    }
  }

  /**
   * Obtener roles del sistema (no eliminables)
   */
  async getSystemRoles() {
    try {
      const roles = await Role.find({ isSystem: true, isActive: true })
        .sort({ level: 1 })
        .lean();
      
      return roles;
    } catch (error) {
      throw new Error(`Error obteniendo roles del sistema: ${error.message}`);
    }
  }

  /**
   * Obtener roles con un nivel mayor o igual al especificado
   */
  async getByMinLevel(minLevel) {
    try {
      const roles = await Role.find({ level: { $gte: minLevel }, isActive: true })
        .sort({ level: 1 })
        .lean();
      
      return roles;
    } catch (error) {
      throw new Error(`Error obteniendo roles por nivel: ${error.message}`);
    }
  }
}

module.exports = RoleRepository;

