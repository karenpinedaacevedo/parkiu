const logger = require('../utils/logger');

/**
 * Servicio de Cache de Permisos y Roles
 * 
 * Implementa un sistema de cache en memoria con:
 * - TTL configurable (por defecto 5 minutos)
 * - Invalidación automática al hacer cambios
 * - Fallback a BD si el cache está vacío
 * - Estadísticas de uso (hits/misses)
 */
class PermissionCacheService {
  constructor(permissionRepository = null, roleRepository = null) {
    this.permissionRepository = permissionRepository;
    this.roleRepository = roleRepository;
    
    this.permissionsCache = new Map();
    this.rolesCache = new Map();
    this.allPermissionsCache = null;
    this.allRolesCache = null;
    this.cacheTimestamps = new Map();
    this.stats = {
      hits: 0,
      misses: 0,
      invalidations: 0
    };
    
    // TTL en milisegundos (5 minutos por defecto)
    this.TTL = process.env.PERMISSIONS_CACHE_TTL 
      ? parseInt(process.env.PERMISSIONS_CACHE_TTL) * 1000 
      : 5 * 60 * 1000;

    logger.info(`🗄️  PermissionCacheService inicializado (TTL: ${this.TTL / 1000}s)`);
  }

  /**
   * Inyectar repositories (para lazy initialization)
   */
  setRepositories(permissionRepository, roleRepository) {
    this.permissionRepository = permissionRepository;
    this.roleRepository = roleRepository;
  }

  /**
   * Verificar si el cache ha expirado
   */
  _isExpired(key) {
    const timestamp = this.cacheTimestamps.get(key);
    if (!timestamp) return true;
    
    const age = Date.now() - timestamp;
    return age > this.TTL;
  }

  /**
   * Actualizar timestamp del cache
   */
  _updateTimestamp(key) {
    this.cacheTimestamps.set(key, Date.now());
  }

  /**
   * Obtener todos los permisos (con cache)
   */
  async getAllPermissions(filters = {}) {
    if (!this.permissionRepository) {
      throw new Error('PermissionCacheService: repositories no configurados');
    }

    const cacheKey = 'all-permissions-' + JSON.stringify(filters);

    // Verificar cache
    if (!this._isExpired(cacheKey) && this.allPermissionsCache) {
      this.stats.hits++;
      logger.debug('✅ Cache HIT: getAllPermissions', { filters });
      return this.allPermissionsCache;
    }

    // Cache miss - consultar BD
    this.stats.misses++;
    logger.debug('❌ Cache MISS: getAllPermissions', { filters });

    const permissions = await this.permissionRepository.getAll(filters);

    // Guardar en cache
    this.allPermissionsCache = permissions;
    this._updateTimestamp(cacheKey);

    return permissions;
  }

  /**
   * Obtener un permiso por código (con cache)
   */
  async getPermissionByCode(code) {
    if (!this.permissionRepository) {
      throw new Error('PermissionCacheService: repositories no configurados');
    }

    const cacheKey = `permission-${code}`;

    // Verificar cache
    if (!this._isExpired(cacheKey) && this.permissionsCache.has(code)) {
      this.stats.hits++;
      logger.debug('✅ Cache HIT: getPermissionByCode', { code });
      return this.permissionsCache.get(code);
    }

    // Cache miss - consultar BD
    this.stats.misses++;
    logger.debug('❌ Cache MISS: getPermissionByCode', { code });

    const permission = await this.permissionRepository.getByCode(code);

    if (permission) {
      this.permissionsCache.set(code, permission);
      this._updateTimestamp(cacheKey);
    }

    return permission;
  }

  /**
   * Obtener permisos por categoría (con cache)
   */
  async getPermissionsByCategory(category) {
    if (!this.permissionRepository) {
      throw new Error('PermissionCacheService: repositories no configurados');
    }

    const cacheKey = `permissions-category-${category}`;

    // Verificar cache
    if (!this._isExpired(cacheKey) && this.permissionsCache.has(cacheKey)) {
      this.stats.hits++;
      logger.debug('✅ Cache HIT: getPermissionsByCategory', { category });
      return this.permissionsCache.get(cacheKey);
    }

    // Cache miss - consultar BD
    this.stats.misses++;
    logger.debug('❌ Cache MISS: getPermissionsByCategory', { category });

    const permissions = await this.permissionRepository.getByCategory(category);

    this.permissionsCache.set(cacheKey, permissions);
    this._updateTimestamp(cacheKey);

    return permissions;
  }

  /**
   * Validar múltiples códigos de permisos (con cache optimizado)
   */
  async validatePermissionCodes(codes) {
    if (!this.permissionRepository) {
      throw new Error('PermissionCacheService: repositories no configurados');
    }

    if (!Array.isArray(codes) || codes.length === 0) {
      return { valid: true, validCodes: [], invalidCodes: [] };
    }

    // Intentar obtener del cache individual
    const cachedResults = [];
    const uncachedCodes = [];

    for (const code of codes) {
      const cached = await this.getPermissionByCode(code);
      if (cached) {
        cachedResults.push(code);
      } else {
        uncachedCodes.push(code);
      }
    }

    // Si todos están en cache, retornar
    if (uncachedCodes.length === 0) {
      return {
        valid: true,
        validCodes: cachedResults,
        invalidCodes: []
      };
    }

    // Validar los no cacheados en BD
    const validation = await this.permissionRepository.validateCodes(uncachedCodes);

    return {
      valid: validation.valid,
      validCodes: [...cachedResults, ...validation.validCodes],
      invalidCodes: validation.invalidCodes
    };
  }

  /**
   * Obtener todos los roles (con cache)
   */
  async getAllRoles(filters = {}) {
    if (!this.roleRepository) {
      throw new Error('PermissionCacheService: repositories no configurados');
    }

    const cacheKey = 'all-roles-' + JSON.stringify(filters);

    // Verificar cache
    if (!this._isExpired(cacheKey) && this.allRolesCache) {
      this.stats.hits++;
      logger.debug('✅ Cache HIT: getAllRoles', { filters });
      return this.allRolesCache;
    }

    // Cache miss - consultar BD
    this.stats.misses++;
    logger.debug('❌ Cache MISS: getAllRoles', { filters });

    const roles = await this.roleRepository.getAll(filters);

    // Guardar en cache
    this.allRolesCache = roles;
    this._updateTimestamp(cacheKey);

    return roles;
  }

  /**
   * Obtener un rol por código (con cache)
   */
  async getRoleByCode(code) {
    if (!this.roleRepository) {
      throw new Error('PermissionCacheService: repositories no configurados');
    }

    const cacheKey = `role-${code}`;

    // Verificar cache
    if (!this._isExpired(cacheKey) && this.rolesCache.has(code)) {
      this.stats.hits++;
      logger.debug('✅ Cache HIT: getRoleByCode', { code });
      return this.rolesCache.get(code);
    }

    // Cache miss - consultar BD
    this.stats.misses++;
    logger.debug('❌ Cache MISS: getRoleByCode', { code });

    const role = await this.roleRepository.getByCode(code);

    if (role) {
      this.rolesCache.set(code, role);
      this._updateTimestamp(cacheKey);
    }

    return role;
  }

  /**
   * Obtener permisos de un usuario (con cache optimizado)
   * Combina el rol del usuario con permisos personalizados
   */
  async getUserPermissions(userRole, customPermissions = [], deniedPermissions = []) {
    // Obtener permisos del rol (cacheado)
    const role = await this.getRoleByCode(userRole);
    
    if (!role) {
      logger.warn(`Rol no encontrado: ${userRole}`);
      return customPermissions.filter(p => !deniedPermissions.includes(p));
    }

    // Combinar permisos del rol + personalizados - denegados
    const allPermissions = [...new Set([...role.permissions, ...customPermissions])];
    const finalPermissions = allPermissions.filter(p => !deniedPermissions.includes(p));

    return finalPermissions;
  }

  /**
   * Verificar si un usuario tiene un permiso específico (optimizado)
   */
  async userHasPermission(userRole, permissionCode, customPermissions = [], deniedPermissions = []) {
    // Si está explícitamente denegado, retornar false inmediatamente
    if (deniedPermissions.includes(permissionCode)) {
      return false;
    }

    // Si tiene el permiso personalizado, retornar true
    if (customPermissions.includes(permissionCode)) {
      return true;
    }

    // Verificar en el rol (cacheado)
    const role = await this.getRoleByCode(userRole);
    return role ? role.permissions.includes(permissionCode) : false;
  }

  /**
   * Invalidar cache de permisos
   */
  invalidatePermissionsCache() {
    this.permissionsCache.clear();
    this.allPermissionsCache = null;
    this.stats.invalidations++;
    logger.info('🔄 Cache de permisos invalidado');
  }

  /**
   * Invalidar cache de roles
   */
  invalidateRolesCache() {
    this.rolesCache.clear();
    this.allRolesCache = null;
    this.stats.invalidations++;
    logger.info('🔄 Cache de roles invalidado');
  }

  /**
   * Invalidar todo el cache
   */
  invalidateAll() {
    this.invalidatePermissionsCache();
    this.invalidateRolesCache();
    this.cacheTimestamps.clear();
    logger.info('🔄 Todo el cache invalidado');
  }

  /**
   * Invalidar un permiso específico
   */
  invalidatePermission(code) {
    this.permissionsCache.delete(code);
    this.cacheTimestamps.delete(`permission-${code}`);
    // También invalidar el cache general por seguridad
    this.allPermissionsCache = null;
    this.stats.invalidations++;
    logger.debug(`🔄 Permiso invalidado: ${code}`);
  }

  /**
   * Invalidar un rol específico
   */
  invalidateRole(code) {
    this.rolesCache.delete(code);
    this.cacheTimestamps.delete(`role-${code}`);
    // También invalidar el cache general por seguridad
    this.allRolesCache = null;
    this.stats.invalidations++;
    logger.debug(`🔄 Rol invalidado: ${code}`);
  }

  /**
   * Obtener estadísticas del cache
   */
  getStats() {
    const hitRate = this.stats.hits + this.stats.misses > 0
      ? ((this.stats.hits / (this.stats.hits + this.stats.misses)) * 100).toFixed(2)
      : 0;

    return {
      hits: this.stats.hits,
      misses: this.stats.misses,
      invalidations: this.stats.invalidations,
      hitRate: `${hitRate}%`,
      cacheSize: {
        permissions: this.permissionsCache.size,
        roles: this.rolesCache.size
      },
      ttl: `${this.TTL / 1000}s`
    };
  }

  /**
   * Resetear estadísticas
   */
  resetStats() {
    this.stats = {
      hits: 0,
      misses: 0,
      invalidations: 0
    };
    logger.info('📊 Estadísticas de cache reseteadas');
  }

  /**
   * Warm up del cache (pre-cargar permisos y roles)
   */
  async warmUp() {
    try {
      logger.info('🔥 Calentando cache de permisos y roles...');
      
      const startTime = Date.now();
      
      // Pre-cargar todos los permisos activos
      await this.getAllPermissions({ isActive: true });
      
      // Pre-cargar todos los roles activos
      await this.getAllRoles({ isActive: true });
      
      const duration = Date.now() - startTime;
      
      logger.info(`✅ Cache calentado exitosamente en ${duration}ms`, {
        permissionsCount: this.allPermissionsCache?.length || 0,
        rolesCount: this.allRolesCache?.length || 0
      });
    } catch (error) {
      logger.error('❌ Error calentando cache:', error);
    }
  }
}

// Exportar singleton
const permissionCacheService = new PermissionCacheService();

module.exports = permissionCacheService;
