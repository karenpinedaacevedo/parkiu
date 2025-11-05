const Permission = require('../database/models/Permission');

class PermissionRepository {
  /**
   * Obtener todos los permisos con filtros opcionales
   */
  async getAll(filters = {}) {
    try {
      const permissions = await Permission.find(filters)
        .sort({ category: 1, order: 1, name: 1 })
        .lean();
      
      return permissions;
    } catch (error) {
      throw new Error(`Error obteniendo permisos: ${error.message}`);
    }
  }

  /**
   * Obtener un permiso por código
   */
  async getByCode(code) {
    try {
      const permission = await Permission.findOne({ code, isActive: true }).lean();
      return permission;
    } catch (error) {
      throw new Error(`Error obteniendo permiso por código: ${error.message}`);
    }
  }

  /**
   * Obtener permisos por categoría
   */
  async getByCategory(category) {
    try {
      const permissions = await Permission.getByCategory(category);
      return permissions;
    } catch (error) {
      throw new Error(`Error obteniendo permisos por categoría: ${error.message}`);
    }
  }

  /**
   * Validar múltiples códigos de permisos
   */
  async validateCodes(codes) {
    try {
      if (!Array.isArray(codes) || codes.length === 0) {
        return { valid: true, validCodes: [], invalidCodes: [] };
      }

      const validation = await Permission.validateCodes(codes);
      return validation;
    } catch (error) {
      throw new Error(`Error validando códigos de permisos: ${error.message}`);
    }
  }

  /**
   * Obtener todas las categorías distintas
   */
  async getAllCategories() {
    try {
      const categories = await Permission.distinct('category');
      return categories;
    } catch (error) {
      throw new Error(`Error obteniendo categorías: ${error.message}`);
    }
  }

  /**
   * Crear un nuevo permiso
   */
  async create(permissionData) {
    try {
      const permission = await Permission.create(permissionData);
      return permission.toObject();
    } catch (error) {
      throw new Error(`Error creando permiso: ${error.message}`);
    }
  }

  /**
   * Actualizar un permiso por código
   */
  async updateByCode(code, updateData) {
    try {
      const permission = await Permission.findOneAndUpdate(
        { code },
        updateData,
        { new: true, runValidators: true }
      ).lean();

      return permission;
    } catch (error) {
      throw new Error(`Error actualizando permiso: ${error.message}`);
    }
  }

  /**
   * Eliminar un permiso por código
   */
  async deleteByCode(code) {
    try {
      const result = await Permission.deleteOne({ code });
      return result.deletedCount > 0;
    } catch (error) {
      throw new Error(`Error eliminando permiso: ${error.message}`);
    }
  }

  /**
   * Verificar si un código de permiso existe
   */
  async existsByCode(code) {
    try {
      const count = await Permission.countDocuments({ code });
      return count > 0;
    } catch (error) {
      throw new Error(`Error verificando existencia de permiso: ${error.message}`);
    }
  }

  /**
   * Contar permisos con filtros
   */
  async count(filters = {}) {
    try {
      return await Permission.countDocuments(filters);
    } catch (error) {
      throw new Error(`Error contando permisos: ${error.message}`);
    }
  }
}

module.exports = PermissionRepository;

