const permissionCacheService = require('./permissionCacheService');
const { PERMISSIONS: HARDCODED_PERMISSIONS } = require('../../config/permissions');
const logger = require('../utils/logger');

/**
 * Servicio de Permisos
 * 
 * Proporciona una interfaz unificada para acceder a permisos,
 * con fallback automático del sistema en BD al archivo hardcoded
 * 
 * Este servicio permite una migración progresiva sin downtime
 */
class PermissionService {
  constructor() {
    this.useDatabase = process.env.USE_DATABASE_PERMISSIONS !== 'false'; // Por defecto true
    logger.info(`🔐 PermissionService inicializado (useDatabase: ${this.useDatabase})`);
  }

  /**
   * Obtener todos los permisos
   * Intenta desde BD, fallback a hardcoded
   */
  async getAllPermissions() {
    if (!this.useDatabase) {
      logger.debug('📋 Usando permisos hardcoded');
      return Object.values(HARDCODED_PERMISSIONS);
    }

    try {
      const permissions = await permissionCacheService.getAllPermissions({ isActive: true });
      
      if (permissions && permissions.length > 0) {
        return permissions.map(p => p.code);
      }

      // Fallback a hardcoded si BD está vacía
      logger.warn('⚠️  BD de permisos vacía, usando fallback hardcoded');
      return Object.values(HARDCODED_PERMISSIONS);
    } catch (error) {
      logger.error('❌ Error obteniendo permisos de BD, usando fallback hardcoded:', error.message);
      return Object.values(HARDCODED_PERMISSIONS);
    }
  }

  /**
   * Verificar si un código de permiso existe
   */
  async permissionExists(code) {
    if (!this.useDatabase) {
      return !!HARDCODED_PERMISSIONS[code];
    }

    try {
      const permission = await permissionCacheService.getPermissionByCode(code);
      return !!permission;
    } catch (error) {
      logger.error('❌ Error verificando permiso:', error.message);
      return !!HARDCODED_PERMISSIONS[code];
    }
  }

  /**
   * Obtener permisos de un usuario
   * Combina rol + permisos personalizados - permisos denegados
   */
  async getUserPermissions(userRole, customPermissions = [], deniedPermissions = []) {
    if (!this.useDatabase) {
      // Usar lógica hardcoded antigua
      const { getPermissionsByRole } = require('../../config/permissions');
      const rolePermissions = getPermissionsByRole(userRole);
      const allPermissions = [...new Set([...rolePermissions, ...customPermissions])];
      return allPermissions.filter(p => !deniedPermissions.includes(p));
    }

    try {
      return await permissionCacheService.getUserPermissions(
        userRole.toUpperCase(), 
        customPermissions, 
        deniedPermissions
      );
    } catch (error) {
      logger.error('❌ Error obteniendo permisos de usuario:', error.message);
      // Fallback
      const { getPermissionsByRole } = require('../../config/permissions');
      const rolePermissions = getPermissionsByRole(userRole);
      const allPermissions = [...new Set([...rolePermissions, ...customPermissions])];
      return allPermissions.filter(p => !deniedPermissions.includes(p));
    }
  }

  /**
   * Verificar si un usuario tiene un permiso específico
   */
  async userHasPermission(userRole, permissionCode, customPermissions = [], deniedPermissions = []) {
    if (!this.useDatabase) {
      // Usar lógica hardcoded antigua
      const { hasPermission } = require('../../config/permissions');
      return hasPermission(userRole, permissionCode, customPermissions, deniedPermissions);
    }

    try {
      return await permissionCacheService.userHasPermission(
        userRole.toUpperCase(),
        permissionCode,
        customPermissions,
        deniedPermissions
      );
    } catch (error) {
      logger.error('❌ Error verificando permiso de usuario:', error.message);
      // Fallback
      const { hasPermission } = require('../../config/permissions');
      return hasPermission(userRole, permissionCode, customPermissions, deniedPermissions);
    }
  }

  /**
   * Validar múltiples códigos de permisos
   */
  async validatePermissions(codes) {
    if (!this.useDatabase) {
      const validCodes = codes.filter(code => !!HARDCODED_PERMISSIONS[code]);
      const invalidCodes = codes.filter(code => !HARDCODED_PERMISSIONS[code]);
      return {
        valid: invalidCodes.length === 0,
        validCodes,
        invalidCodes
      };
    }

    try {
      return await permissionCacheService.validatePermissionCodes(codes);
    } catch (error) {
      logger.error('❌ Error validando permisos:', error.message);
      // Fallback
      const validCodes = codes.filter(code => !!HARDCODED_PERMISSIONS[code]);
      const invalidCodes = codes.filter(code => !HARDCODED_PERMISSIONS[code]);
      return {
        valid: invalidCodes.length === 0,
        validCodes,
        invalidCodes
      };
    }
  }

  /**
   * Obtener permisos por categoría
   */
  async getPermissionsByCategory(category) {
    if (!this.useDatabase) {
      // Filtrar permisos hardcoded por categoría (no tenemos metadata completa)
      logger.warn('⚠️  getPermissionsByCategory no soportado en modo hardcoded');
      return [];
    }

    try {
      const permissions = await permissionCacheService.getPermissionsByCategory(category);
      return permissions.map(p => p.code);
    } catch (error) {
      logger.error('❌ Error obteniendo permisos por categoría:', error.message);
      return [];
    }
  }

  /**
   * Obtener todas las categorías disponibles
   */
  async getAllCategories() {
    if (!this.useDatabase) {
      // Retornar categorías básicas
      return [
        'Usuarios',
        'Celdas',
        'Reservas',
        'Dispositivos',
        'Dashboard',
        'Reportes',
        'Alertas',
        'Reglas',
        'Configuración',
        'Auditoría'
      ];
    }

    try {
      const PermissionRepo = require('../../infrastructure/repositories/permissionRepository');
      const permissionRepository = new PermissionRepo();
      return await permissionRepository.getAllCategories();
    } catch (error) {
      logger.error('❌ Error obteniendo categorías:', error.message);
      return [];
    }
  }

  /**
   * Obtener información completa de un permiso
   */
  async getPermissionDetails(code) {
    if (!this.useDatabase) {
      if (HARDCODED_PERMISSIONS[code]) {
        return {
          code,
          name: code.replace(/_/g, ' ').toLowerCase(),
          description: `Permiso: ${code}`,
          isActive: true,
          isSystem: true
        };
      }
      return null;
    }

    try {
      return await permissionCacheService.getPermissionByCode(code);
    } catch (error) {
      logger.error('❌ Error obteniendo detalles de permiso:', error.message);
      return null;
    }
  }

  /**
   * Cambiar entre modo BD y modo hardcoded (solo para testing/desarrollo)
   */
  setUseDatabase(value) {
    this.useDatabase = value;
    logger.info(`🔄 Modo de permisos cambiado: useDatabase = ${value}`);
  }

  /**
   * Verificar estado del sistema de permisos
   */
  async getSystemStatus() {
    try {
      const permissions = await this.getAllPermissions();
      const cacheStats = permissionCacheService.getStats();

      return {
        mode: this.useDatabase ? 'database' : 'hardcoded',
        permissionsCount: permissions.length,
        cacheStats,
        healthy: permissions.length > 0
      };
    } catch (error) {
      return {
        mode: this.useDatabase ? 'database' : 'hardcoded',
        permissionsCount: 0,
        error: error.message,
        healthy: false
      };
    }
  }
}

// Exportar singleton
module.exports = new PermissionService();

