// El servicio se exporta como singleton, necesitamos mockearlo
const service = require('../../../src/core/services/permissionCacheService');

describe('PermissionCacheService', () => {
  let mockPermissionRepository;
  let mockRoleRepository;

  beforeEach(() => {
    // Mock repositories
    mockPermissionRepository = {
      getAll: jest.fn(),
      getByCode: jest.fn(),
      getByCategory: jest.fn(),
      validateCodes: jest.fn()
    };

    mockRoleRepository = {
      getAll: jest.fn(),
      getByCode: jest.fn()
    };

    // Inyectar mocks en el singleton
    service.setRepositories(mockPermissionRepository, mockRoleRepository);
    
    // Limpiar cache y stats antes de cada test
    service.invalidateAll();
    service.resetStats();
    
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('initialization', () => {
    it('should have cache data structures', () => {
      expect(service.permissionsCache).toBeInstanceOf(Map);
      expect(service.rolesCache).toBeInstanceOf(Map);
      expect(service.stats).toBeDefined();
      expect(service.TTL).toBeDefined();
    });
  });

  describe('setRepositories', () => {
    it('should set repositories', () => {
      service.setRepositories(mockPermissionRepository, mockRoleRepository);
      
      expect(service.permissionRepository).toBe(mockPermissionRepository);
      expect(service.roleRepository).toBe(mockRoleRepository);
    });
  });

  describe('getAllPermissions', () => {
    it('should fetch permissions from repository on first call (cache miss)', async () => {
      const mockPermissions = [
        { code: 'CAN_VIEW', name: 'View' },
        { code: 'CAN_EDIT', name: 'Edit' }
      ];
      mockPermissionRepository.getAll.mockResolvedValue(mockPermissions);

      const result = await service.getAllPermissions();

      expect(mockPermissionRepository.getAll).toHaveBeenCalledWith({});
      expect(result).toEqual(mockPermissions);
      expect(service.stats.misses).toBe(1);
      expect(service.stats.hits).toBe(0);
    });

    it('should return cached permissions on second call (cache hit)', async () => {
      const mockPermissions = [{ code: 'CAN_VIEW', name: 'View' }];
      mockPermissionRepository.getAll.mockResolvedValue(mockPermissions);

      // Primera llamada (cache miss)
      await service.getAllPermissions();
      
      // Segunda llamada (cache hit)
      const result = await service.getAllPermissions();

      expect(mockPermissionRepository.getAll).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockPermissions);
      expect(service.stats.hits).toBe(1);
      expect(service.stats.misses).toBe(1);
    });

    it('should throw error if repository not configured', async () => {
      // Temporalmente eliminar repositories
      service.setRepositories(null, null);
      
      await expect(service.getAllPermissions()).rejects.toThrow(
        'PermissionCacheService: repositories no configurados'
      );
      
      // Restaurar
      service.setRepositories(mockPermissionRepository, mockRoleRepository);
    });

    it('should accept filters parameter', async () => {
      const filters = { isActive: true };
      mockPermissionRepository.getAll.mockResolvedValue([]);

      await service.getAllPermissions(filters);

      expect(mockPermissionRepository.getAll).toHaveBeenCalledWith(filters);
    });
  });

  describe('getPermissionByCode', () => {
    it('should fetch permission by code on first call', async () => {
      const mockPermission = { code: 'CAN_VIEW', name: 'View' };
      mockPermissionRepository.getByCode.mockResolvedValue(mockPermission);

      const result = await service.getPermissionByCode('CAN_VIEW');

      expect(mockPermissionRepository.getByCode).toHaveBeenCalledWith('CAN_VIEW');
      expect(result).toEqual(mockPermission);
      expect(service.stats.misses).toBe(1);
    });

    it('should return cached permission on second call', async () => {
      const mockPermission = { code: 'CAN_VIEW', name: 'View' };
      mockPermissionRepository.getByCode.mockResolvedValue(mockPermission);

      await service.getPermissionByCode('CAN_VIEW');
      const result = await service.getPermissionByCode('CAN_VIEW');

      expect(mockPermissionRepository.getByCode).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockPermission);
      expect(service.stats.hits).toBe(1);
    });

    it('should return null if permission not found', async () => {
      mockPermissionRepository.getByCode.mockResolvedValue(null);

      const result = await service.getPermissionByCode('NONEXISTENT');

      expect(result).toBeNull();
    });

    it('should throw error if repository not configured', async () => {
      service.setRepositories(null, null);
      
      await expect(service.getPermissionByCode('CAN_VIEW')).rejects.toThrow(
        'PermissionCacheService: repositories no configurados'
      );
      
      service.setRepositories(mockPermissionRepository, mockRoleRepository);
    });
  });

  describe('getPermissionsByCategory', () => {
    it('should fetch permissions by category', async () => {
      const mockPermissions = [{ code: 'CAN_VIEW', category: 'USERS' }];
      mockPermissionRepository.getByCategory.mockResolvedValue(mockPermissions);

      const result = await service.getPermissionsByCategory('USERS');

      expect(mockPermissionRepository.getByCategory).toHaveBeenCalledWith('USERS');
      expect(result).toEqual(mockPermissions);
    });

    it('should cache permissions by category', async () => {
      const mockPermissions = [{ code: 'CAN_VIEW', category: 'USERS' }];
      mockPermissionRepository.getByCategory.mockResolvedValue(mockPermissions);

      await service.getPermissionsByCategory('USERS');
      await service.getPermissionsByCategory('USERS');

      expect(mockPermissionRepository.getByCategory).toHaveBeenCalledTimes(1);
      expect(service.stats.hits).toBe(1);
    });
  });

  describe('validatePermissionCodes', () => {
    it('should return valid=true for empty array', async () => {
      const result = await service.validatePermissionCodes([]);

      expect(result).toEqual({
        valid: true,
        validCodes: [],
        invalidCodes: []
      });
    });

    it('should validate multiple permission codes', async () => {
      mockPermissionRepository.getByCode
        .mockResolvedValueOnce({ code: 'CAN_VIEW' })
        .mockResolvedValueOnce(null);
      
      mockPermissionRepository.validateCodes.mockResolvedValue({
        valid: false,
        validCodes: [],
        invalidCodes: ['CAN_INVALID']
      });

      const result = await service.validatePermissionCodes(['CAN_VIEW', 'CAN_INVALID']);

      expect(result.validCodes).toContain('CAN_VIEW');
      expect(result.invalidCodes).toContain('CAN_INVALID');
      expect(result.valid).toBe(false);
    });

    it('should return all valid if all codes are cached', async () => {
      mockPermissionRepository.getByCode
        .mockResolvedValueOnce({ code: 'CAN_VIEW' })
        .mockResolvedValueOnce({ code: 'CAN_EDIT' });

      const result = await service.validatePermissionCodes(['CAN_VIEW', 'CAN_EDIT']);

      expect(result).toEqual({
        valid: true,
        validCodes: ['CAN_VIEW', 'CAN_EDIT'],
        invalidCodes: []
      });
      expect(mockPermissionRepository.validateCodes).not.toHaveBeenCalled();
    });
  });

  describe('getAllRoles', () => {
    it('should fetch roles from repository on first call', async () => {
      const mockRoles = [{ code: 'ADMIN', name: 'Administrator' }];
      mockRoleRepository.getAll.mockResolvedValue(mockRoles);

      const result = await service.getAllRoles();

      expect(mockRoleRepository.getAll).toHaveBeenCalledWith({});
      expect(result).toEqual(mockRoles);
      expect(service.stats.misses).toBe(1);
    });

    it('should return cached roles on second call', async () => {
      const mockRoles = [{ code: 'ADMIN', name: 'Administrator' }];
      mockRoleRepository.getAll.mockResolvedValue(mockRoles);

      await service.getAllRoles();
      const result = await service.getAllRoles();

      expect(mockRoleRepository.getAll).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockRoles);
      expect(service.stats.hits).toBe(1);
    });

    it('should throw error if repository not configured', async () => {
      service.setRepositories(null, null);
      
      await expect(service.getAllRoles()).rejects.toThrow(
        'PermissionCacheService: repositories no configurados'
      );
      
      service.setRepositories(mockPermissionRepository, mockRoleRepository);
    });
  });

  describe('getRoleByCode', () => {
    it('should fetch role by code on first call', async () => {
      const mockRole = { code: 'ADMIN', name: 'Administrator' };
      mockRoleRepository.getByCode.mockResolvedValue(mockRole);

      const result = await service.getRoleByCode('ADMIN');

      expect(mockRoleRepository.getByCode).toHaveBeenCalledWith('ADMIN');
      expect(result).toEqual(mockRole);
      expect(service.stats.misses).toBe(1);
    });

    it('should return cached role on second call', async () => {
      const mockRole = { code: 'ADMIN', name: 'Administrator' };
      mockRoleRepository.getByCode.mockResolvedValue(mockRole);

      await service.getRoleByCode('ADMIN');
      const result = await service.getRoleByCode('ADMIN');

      expect(mockRoleRepository.getByCode).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockRole);
      expect(service.stats.hits).toBe(1);
    });
  });

  describe('invalidatePermissionsCache', () => {
    it('should clear all permissions cache', async () => {
      // Poblar cache
      mockPermissionRepository.getAll.mockResolvedValue([{ code: 'CAN_VIEW' }]);
      await service.getAllPermissions();
      expect(service.stats.hits).toBe(0);

      // Invalidar
      service.invalidatePermissionsCache();

      // Verificar que se borró
      await service.getAllPermissions();
      expect(mockPermissionRepository.getAll).toHaveBeenCalledTimes(2);
      expect(service.stats.invalidations).toBe(1);
    });
  });

  describe('invalidateRolesCache', () => {
    it('should clear all roles cache', async () => {
      mockRoleRepository.getAll.mockResolvedValue([{ code: 'ADMIN' }]);
      await service.getAllRoles();

      service.invalidateRolesCache();

      await service.getAllRoles();
      expect(mockRoleRepository.getAll).toHaveBeenCalledTimes(2);
      expect(service.stats.invalidations).toBe(1);
    });
  });

  describe('invalidateAll', () => {
    it('should clear both permissions and roles cache', async () => {
      mockPermissionRepository.getAll.mockResolvedValue([]);
      mockRoleRepository.getAll.mockResolvedValue([]);
      
      await service.getAllPermissions();
      await service.getAllRoles();

      service.invalidateAll();

      expect(service.permissionsCache.size).toBe(0);
      expect(service.rolesCache.size).toBe(0);
      expect(service.allPermissionsCache).toBeNull();
      expect(service.allRolesCache).toBeNull();
      // invalidateAll llama a invalidatePermissionsCache (1) + invalidateRolesCache (1) = 2
      expect(service.stats.invalidations).toBe(2);
    });
  });

  describe('invalidatePermission', () => {
    it('should invalidate specific permission by code', async () => {
      mockPermissionRepository.getByCode.mockResolvedValue({ code: 'CAN_VIEW' });
      await service.getPermissionByCode('CAN_VIEW');

      service.invalidatePermission('CAN_VIEW');

      await service.getPermissionByCode('CAN_VIEW');
      expect(mockPermissionRepository.getByCode).toHaveBeenCalledTimes(2);
    });
  });

  describe('invalidateRole', () => {
    it('should invalidate specific role by code', async () => {
      mockRoleRepository.getByCode.mockResolvedValue({ code: 'ADMIN' });
      await service.getRoleByCode('ADMIN');

      service.invalidateRole('ADMIN');

      await service.getRoleByCode('ADMIN');
      expect(mockRoleRepository.getByCode).toHaveBeenCalledTimes(2);
    });
  });

  describe('getStats', () => {
    it('should return cache statistics', async () => {
      mockPermissionRepository.getAll.mockResolvedValue([]);
      
      await service.getAllPermissions(); // miss
      await service.getAllPermissions(); // hit

      const stats = service.getStats();

      expect(stats).toEqual({
        hits: 1,
        misses: 1,
        invalidations: 0,
        hitRate: '50.00%',
        cacheSize: {
          permissions: 0,
          roles: 0
        },
        ttl: expect.any(String)
      });
    });

    it('should handle division by zero in hitRate', () => {
      const stats = service.getStats();

      expect(stats.hitRate).toBe('0%');
    });
  });

  describe('resetStats', () => {
    it('should reset statistics to zero', async () => {
      mockPermissionRepository.getAll.mockResolvedValue([]);
      await service.getAllPermissions();
      
      expect(service.stats.misses).toBe(1);

      service.resetStats();

      expect(service.stats).toEqual({ hits: 0, misses: 0, invalidations: 0 });
    });
  });

  describe('warmUp', () => {
    it('should preload all permissions and roles', async () => {
      mockPermissionRepository.getAll.mockResolvedValue([
        { code: 'CAN_VIEW' },
        { code: 'CAN_EDIT' }
      ]);
      mockRoleRepository.getAll.mockResolvedValue([
        { code: 'ADMIN' },
        { code: 'USER' }
      ]);

      await service.warmUp();

      expect(mockPermissionRepository.getAll).toHaveBeenCalled();
      expect(mockRoleRepository.getAll).toHaveBeenCalled();
      expect(service.allPermissionsCache).toHaveLength(2);
      expect(service.allRolesCache).toHaveLength(2);
    });

    it('should handle repository errors gracefully', async () => {
      mockPermissionRepository.getAll.mockRejectedValue(new Error('DB error'));
      mockRoleRepository.getAll.mockRejectedValue(new Error('DB error'));

      await expect(service.warmUp()).resolves.not.toThrow();
    });
  });

  describe('TTL expiration', () => {
    it('should expire cache after TTL', async () => {
      // Configurar TTL corto (100ms)
      service.TTL = 100;
      
      mockPermissionRepository.getAll.mockResolvedValue([{ code: 'CAN_VIEW' }]);

      // Primera llamada
      await service.getAllPermissions();
      expect(service.stats.misses).toBe(1);

      // Esperar que expire el TTL
      await new Promise(resolve => setTimeout(resolve, 150));

      // Segunda llamada después de expiración
      await service.getAllPermissions();
      expect(service.stats.misses).toBe(2); // Cache miss otra vez
      expect(mockPermissionRepository.getAll).toHaveBeenCalledTimes(2);
    });
  });
});

