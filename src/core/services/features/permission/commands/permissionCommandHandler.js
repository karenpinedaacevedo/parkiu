const logger = require('../../../../utils/logger');
const Permission = require('../../../../../infrastructure/database/models/Permission');

/**
 * Handler centralizado para todos los Commands de Permission
 * Integra auditService y permissionCacheService
 */
class PermissionCommandHandler {
  constructor(auditService, permissionCacheService) {
    this.Permission = Permission;
    this.auditService = auditService;
    this.permissionCacheService = permissionCacheService;
  }

  /**
   * Crear nuevo permiso
   */
  async createPermission(data, userId, userEmail, requestIp, userAgent) {
    logger.info('✏️ [PermissionCommandHandler] Creando permiso');

    // Validaciones
    if (!data.code || !data.name) {
      throw new Error('code y name son requeridos');
    }

    // Verificar que no existe
    const existing = await this.Permission.findOne({ code: data.code });
    if (existing) {
      throw new Error(`Ya existe un permiso con el código ${data.code}`);
    }

    // Crear
    const permission = new this.Permission({
      ...data,
      createdBy: userId
    });

    await permission.save();

    // Invalidar cache
    this.permissionCacheService.invalidatePermissionsCache();

    // Auditoría
    await this.auditService.log({
      userId,
      userEmail,
      action: 'CREATE_PERMISSION',
      resource: 'permissions',
      resourceId: permission._id.toString(),
      details: {
        code: permission.code,
        name: permission.name,
        category: permission.category
      },
      ipAddress: requestIp,
      userAgent
    });

    logger.info(`✅ Permiso creado: ${permission.code}`);
    return permission;
  }

  /**
   * Actualizar permiso
   */
  async updatePermission(permissionId, data, userId, userEmail, requestIp, userAgent) {
    logger.info('📝 [PermissionCommandHandler] Actualizando permiso');

    // Buscar permiso
    const permission = await this.Permission.findById(permissionId);
    
    if (!permission) {
      throw new Error('Permiso no encontrado');
    }

    // Verificar que no sea del sistema si se intenta cambiar código
    if (data.code && data.code !== permission.code && permission.isSystem) {
      throw new Error('No se puede modificar el código de un permiso del sistema');
    }

    // Verificar unicidad de código si cambió
    if (data.code && data.code !== permission.code) {
      const existing = await this.Permission.findOne({ code: data.code });
      if (existing) {
        throw new Error(`Ya existe un permiso con el código ${data.code}`);
      }
    }

    // Guardar valores anteriores para auditoría
    const previousValues = {
      code: permission.code,
      name: permission.name,
      description: permission.description,
      category: permission.category,
      isActive: permission.isActive
    };

    // Actualizar
    Object.assign(permission, {
      ...data,
      lastModifiedBy: userId,
      lastModifiedDate: new Date()
    });

    await permission.save();

    // Invalidar cache
    this.permissionCacheService.invalidatePermissionsCache();

    // Auditoría
    await this.auditService.log({
      userId,
      userEmail,
      action: 'UPDATE_PERMISSION',
      resource: 'permissions',
      resourceId: permissionId,
      details: {
        previousValues,
        newValues: {
          code: permission.code,
          name: permission.name,
          description: permission.description,
          category: permission.category,
          isActive: permission.isActive
        }
      },
      ipAddress: requestIp,
      userAgent
    });

    logger.info(`✅ Permiso actualizado: ${permission.code}`);
    return permission;
  }

  /**
   * Eliminar permiso
   */
  async deletePermission(permissionId, userId, userEmail, requestIp, userAgent) {
    logger.info('🗑️  [PermissionCommandHandler] Eliminando permiso');

    const permission = await this.Permission.findById(permissionId);
    
    if (!permission) {
      throw new Error('Permiso no encontrado');
    }

    if (permission.isSystem) {
      throw new Error('No se puede eliminar un permiso del sistema');
    }

    // Guardar info para auditoría
    const permissionData = {
      code: permission.code,
      name: permission.name,
      category: permission.category
    };

    await this.Permission.findByIdAndDelete(permissionId);

    // Invalidar cache
    this.permissionCacheService.invalidatePermissionsCache();

    // Auditoría
    await this.auditService.log({
      userId,
      userEmail,
      action: 'DELETE_PERMISSION',
      resource: 'permissions',
      resourceId: permissionId,
      details: permissionData,
      ipAddress: requestIp,
      userAgent
    });

    logger.info(`✅ Permiso eliminado: ${permissionData.code}`);
    return { success: true, message: 'Permiso eliminado exitosamente' };
  }

  /**
   * Activar/Desactivar permiso
   */
  async togglePermission(permissionId, userId, userEmail, requestIp, userAgent) {
    logger.info('🔄 [PermissionCommandHandler] Cambiando estado de permiso');

    const permission = await this.Permission.findById(permissionId);
    
    if (!permission) {
      throw new Error('Permiso no encontrado');
    }

    const previousState = permission.isActive;
    permission.isActive = !permission.isActive;
    permission.lastModifiedBy = userId;
    permission.lastModifiedDate = new Date();

    await permission.save();

    // Invalidar cache
    this.permissionCacheService.invalidatePermissionsCache();

    // Auditoría
    await this.auditService.log({
      userId,
      userEmail,
      action: permission.isActive ? 'ACTIVATE_PERMISSION' : 'DEACTIVATE_PERMISSION',
      resource: 'permissions',
      resourceId: permissionId,
      details: {
        code: permission.code,
        previousState,
        newState: permission.isActive
      },
      ipAddress: requestIp,
      userAgent
    });

    logger.info(`✅ Permiso ${permission.isActive ? 'activado' : 'desactivado'}: ${permission.code}`);
    return permission;
  }
}

module.exports = PermissionCommandHandler;

