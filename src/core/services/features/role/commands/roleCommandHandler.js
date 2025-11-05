const logger = require('../../../../utils/logger');
const Role = require('../../../../../infrastructure/database/models/Role');
const Permission = require('../../../../../infrastructure/database/models/Permission');
const User = require('../../../../../infrastructure/database/models/User');

/**
 * Handler centralizado para todos los Commands de Role
 * Integra auditService y permissionCacheService
 */
class RoleCommandHandler {
  constructor(auditService, permissionCacheService) {
    this.Role = Role;
    this.Permission = Permission;
    this.User = User;
    this.auditService = auditService;
    this.permissionCacheService = permissionCacheService;
  }

  /**
   * Crear nuevo rol
   */
  async createRole(data, userId, userEmail, requestIp, userAgent) {
    logger.info('✏️ [RoleCommandHandler] Creando rol');

    // Validaciones
    if (!data.code || !data.name || data.level === undefined || data.order === undefined) {
      throw new Error('code, name, level y order son requeridos');
    }

    // Verificar que no existe
    const existing = await this.Role.findOne({ code: data.code });
    if (existing) {
      throw new Error(`Ya existe un rol con el código ${data.code}`);
    }

    // Validar permisos si se proporcionan
    if (data.permissions && data.permissions.length > 0) {
      const validPermissions = await this.Permission.find({
        code: { $in: data.permissions }
      });

      if (validPermissions.length !== data.permissions.length) {
        throw new Error('Algunos permisos no existen');
      }
    }

    // Crear
    const role = new this.Role({
      ...data,
      createdBy: userId
    });

    await role.save();

    // Invalidar cache
    this.permissionCacheService.invalidatePermissionsCache();

    // Auditoría
    await this.auditService.log({
      userId,
      userEmail,
      action: 'CREATE_ROLE',
      resource: 'roles',
      resourceId: role._id.toString(),
      details: {
        code: role.code,
        name: role.name,
        level: role.level,
        permissionsCount: role.permissions?.length || 0
      },
      ipAddress: requestIp,
      userAgent
    });

    logger.info(`✅ Rol creado: ${role.code}`);
    return role;
  }

  /**
   * Actualizar rol
   */
  async updateRole(roleId, data, userId, userEmail, requestIp, userAgent) {
    logger.info('📝 [RoleCommandHandler] Actualizando rol');

    const role = await this.Role.findById(roleId);
    
    if (!role) {
      throw new Error('Rol no encontrado');
    }

    // Verificar que no sea del sistema si se intenta cambiar código
    if (data.code && data.code !== role.code && role.isSystem) {
      throw new Error('No se puede modificar el código de un rol del sistema');
    }

    // Verificar unicidad de código si cambió
    if (data.code && data.code !== role.code) {
      const existing = await this.Role.findOne({ code: data.code });
      if (existing) {
        throw new Error(`Ya existe un rol con el código ${data.code}`);
      }
    }

    // Validar permisos si se proporcionan
    if (data.permissions) {
      const validPermissions = await this.Permission.find({
        code: { $in: data.permissions }
      });

      if (validPermissions.length !== data.permissions.length) {
        throw new Error('Algunos permisos no existen');
      }
    }

    // Guardar valores anteriores para auditoría
    const previousValues = {
      code: role.code,
      name: role.name,
      description: role.description,
      level: role.level,
      order: role.order,
      permissions: role.permissions
    };

    // Actualizar
    Object.assign(role, {
      ...data,
      lastModifiedBy: userId,
      lastModifiedDate: new Date()
    });

    await role.save();

    // Invalidar cache
    this.permissionCacheService.invalidatePermissionsCache();

    // Auditoría
    await this.auditService.log({
      userId,
      userEmail,
      action: 'UPDATE_ROLE',
      resource: 'roles',
      resourceId: roleId,
      details: {
        previousValues,
        newValues: {
          code: role.code,
          name: role.name,
          level: role.level,
          permissionsCount: role.permissions?.length || 0
        }
      },
      ipAddress: requestIp,
      userAgent
    });

    logger.info(`✅ Rol actualizado: ${role.code}`);
    return role;
  }

  /**
   * Actualizar permisos de un rol
   */
  async updateRolePermissions(roleId, permissions, userId, userEmail, requestIp, userAgent) {
    logger.info('🔑 [RoleCommandHandler] Actualizando permisos de rol');

    const role = await this.Role.findById(roleId);
    
    if (!role) {
      throw new Error('Rol no encontrado');
    }

    // Validar permisos
    const validPermissions = await this.Permission.find({
      code: { $in: permissions }
    });

    if (validPermissions.length !== permissions.length) {
      throw new Error('Algunos permisos no existen');
    }

    const previousPermissions = [...role.permissions];

    // Actualizar
    role.permissions = permissions;
    role.lastModifiedBy = userId;
    role.lastModifiedDate = new Date();

    await role.save();

    // Invalidar cache
    this.permissionCacheService.invalidatePermissionsCache();

    // Auditoría
    await this.auditService.log({
      userId,
      userEmail,
      action: 'UPDATE_ROLE_PERMISSIONS',
      resource: 'roles',
      resourceId: roleId,
      details: {
        roleCode: role.code,
        previousPermissions,
        newPermissions: permissions,
        addedPermissions: permissions.filter(p => !previousPermissions.includes(p)),
        removedPermissions: previousPermissions.filter(p => !permissions.includes(p))
      },
      ipAddress: requestIp,
      userAgent
    });

    logger.info(`✅ Permisos de rol actualizados: ${role.code}`);
    return role;
  }

  /**
   * Eliminar rol
   */
  async deleteRole(roleId, userId, userEmail, requestIp, userAgent) {
    logger.info('🗑️  [RoleCommandHandler] Eliminando rol');

    const role = await this.Role.findById(roleId);
    
    if (!role) {
      throw new Error('Rol no encontrado');
    }

    if (role.isSystem) {
      throw new Error('No se puede eliminar un rol del sistema');
    }

    // Verificar que no haya usuarios con este rol
    const usersWithRole = await this.User.countDocuments({ role: role.code });
    if (usersWithRole > 0) {
      throw new Error(`No se puede eliminar el rol porque ${usersWithRole} usuario(s) lo tienen asignado`);
    }

    // Guardar info para auditoría
    const roleData = {
      code: role.code,
      name: role.name,
      level: role.level
    };

    await this.Role.findByIdAndDelete(roleId);

    // Invalidar cache
    this.permissionCacheService.invalidatePermissionsCache();

    // Auditoría
    await this.auditService.log({
      userId,
      userEmail,
      action: 'DELETE_ROLE',
      resource: 'roles',
      resourceId: roleId,
      details: roleData,
      ipAddress: requestIp,
      userAgent
    });

    logger.info(`✅ Rol eliminado: ${roleData.code}`);
    return { success: true, message: 'Rol eliminado exitosamente' };
  }

  /**
   * Activar/Desactivar rol
   */
  async toggleRole(roleId, userId, userEmail, requestIp, userAgent) {
    logger.info('🔄 [RoleCommandHandler] Cambiando estado de rol');

    const role = await this.Role.findById(roleId);
    
    if (!role) {
      throw new Error('Rol no encontrado');
    }

    const previousState = role.isActive;
    role.isActive = !role.isActive;
    role.lastModifiedBy = userId;
    role.lastModifiedDate = new Date();

    await role.save();

    // Invalidar cache
    this.permissionCacheService.invalidatePermissionsCache();

    // Auditoría
    await this.auditService.log({
      userId,
      userEmail,
      action: role.isActive ? 'ACTIVATE_ROLE' : 'DEACTIVATE_ROLE',
      resource: 'roles',
      resourceId: roleId,
      details: {
        code: role.code,
        previousState,
        newState: role.isActive
      },
      ipAddress: requestIp,
      userAgent
    });

    logger.info(`✅ Rol ${role.isActive ? 'activado' : 'desactivado'}: ${role.code}`);
    return role;
  }
}

module.exports = RoleCommandHandler;

