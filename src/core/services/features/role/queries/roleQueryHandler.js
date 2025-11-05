const logger = require('../../../../utils/logger');
const Role = require('../../../../../infrastructure/database/models/Role');
const Permission = require('../../../../../infrastructure/database/models/Permission');
const User = require('../../../../../infrastructure/database/models/User');

/**
 * Handler centralizado para todas las Queries de Role
 */
class RoleQueryHandler {
  constructor() {
    this.Role = Role;
    this.Permission = Permission;
    this.User = User;
  }

  /**
   * Obtener todos los roles con filtros
   */
  async getAllRoles(filters, includePermissions = false) {
    logger.info('📋 [RoleQueryHandler] Obteniendo todos los roles');

    const roles = await this.Role.find(filters)
      .sort({ order: 1, level: 1 })
      .lean();

    // Si se solicitan detalles de permisos
    if (includePermissions) {
      for (const role of roles) {
        if (role.permissions && role.permissions.length > 0) {
          const permissionsDetail = await this.Permission.find({
            code: { $in: role.permissions },
            isActive: true
          }).select('code name description category').lean();
          
          role.permissionsDetail = permissionsDetail;
        } else {
          role.permissionsDetail = [];
        }
      }
    }

    return roles;
  }

  /**
   * Obtener rol por ID
   */
  async getRoleById(roleId, includePermissions = false) {
    logger.info('📋 [RoleQueryHandler] Obteniendo rol por ID');

    const role = await this.Role.findById(roleId).lean();
    
    if (!role) {
      throw new Error('Rol no encontrado');
    }

    // Incluir detalles de permisos
    if (includePermissions && role.permissions && role.permissions.length > 0) {
      const permissionsDetail = await this.Permission.find({
        code: { $in: role.permissions },
        isActive: true
      }).select('code name description category').lean();
      
      role.permissionsDetail = permissionsDetail;
    }

    return role;
  }

  /**
   * Obtener estadísticas de roles
   */
  async getRolesStats() {
    logger.info('📊 [RoleQueryHandler] Obteniendo estadísticas de roles');

    const [totalRoles, activeRoles, systemRoles, usersByRole] = await Promise.all([
      this.Role.countDocuments(),
      this.Role.countDocuments({ isActive: true }),
      this.Role.find({ isSystem: true }).countDocuments(),
      this.User.aggregate([
        {
          $group: {
            _id: '$role',
            count: { $sum: 1 }
          }
        }
      ])
    ]);

    return {
      totalRoles,
      activeRoles,
      systemRoles,
      usersByRole
    };
  }
}

module.exports = RoleQueryHandler;

