const logger = require('../../../../utils/logger');
const Permission = require('../../../../../infrastructure/database/models/Permission');

/**
 * Handler centralizado para todas las Queries de Permission
 * Accede directamente al modelo Permission (pragmático)
 */
class PermissionQueryHandler {
  constructor() {
    this.Permission = Permission;
  }

  /**
   * Obtener todos los permisos con filtros y paginación
   */
  async getAllPermissions(filters, page, limit) {
    logger.info('📋 [PermissionQueryHandler] Obteniendo todos los permisos');

    const skip = (page - 1) * limit;

    const [permissions, total] = await Promise.all([
      this.Permission.find(filters)
        .sort({ category: 1, order: 1, name: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      this.Permission.countDocuments(filters)
    ]);

    return {
      permissions,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  /**
   * Obtener permiso por ID
   */
  async getPermissionById(permissionId) {
    logger.info('📋 [PermissionQueryHandler] Obteniendo permiso por ID');

    const permission = await this.Permission.findById(permissionId);
    
    if (!permission) {
      throw new Error('Permiso no encontrado');
    }

    return permission;
  }

  /**
   * Obtener permisos por categoría
   */
  async getPermissionsByCategory(category) {
    logger.info('📋 [PermissionQueryHandler] Obteniendo permisos por categoría');

    const permissions = await this.Permission.find({ category, isActive: true })
      .sort({ order: 1, name: 1 })
      .lean();

    return permissions;
  }

  /**
   * Obtener todas las categorías únicas
   */
  async getCategories() {
    logger.info('📋 [PermissionQueryHandler] Obteniendo categorías de permisos');

    const categories = await this.Permission.distinct('category');
    
    return categories.map(cat => ({
      code: cat,
      name: this.formatCategoryName(cat)
    }));
  }

  /**
   * Obtener estado del sistema de permisos
   */
  async getSystemStatus() {
    logger.info('📊 [PermissionQueryHandler] Obteniendo estado del sistema');

    const [total, active, inactive, byCategory] = await Promise.all([
      this.Permission.countDocuments(),
      this.Permission.countDocuments({ isActive: true }),
      this.Permission.countDocuments({ isActive: false }),
      this.Permission.aggregate([
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 },
            active: { $sum: { $cond: ['$isActive', 1, 0] } }
          }
        },
        { $sort: { _id: 1 } }
      ])
    ]);

    return {
      total,
      active,
      inactive,
      byCategory
    };
  }

  /**
   * Validar que los permisos existen
   */
  async validatePermissions(permissionCodes) {
    logger.info('✔️ [PermissionQueryHandler] Validando permisos');

    const validPermissions = await this.Permission.find({
      code: { $in: permissionCodes },
      isActive: true
    }).lean();

    const validCodes = validPermissions.map(p => p.code);
    const invalidCodes = permissionCodes.filter(code => !validCodes.includes(code));

    return {
      valid: invalidCodes.length === 0,
      validPermissions: validCodes,
      invalidPermissions: invalidCodes
    };
  }

  // Helper
  formatCategoryName(category) {
    const names = {
      'users': 'Usuarios',
      'roles': 'Roles',
      'permissions': 'Permisos',
      'parking': 'Estacionamiento',
      'reservations': 'Reservas',
      'reports': 'Reportes',
      'system': 'Sistema',
      'devices': 'Dispositivos',
      'dashboard': 'Dashboard'
    };
    return names[category] || category;
  }
}

module.exports = PermissionQueryHandler;

