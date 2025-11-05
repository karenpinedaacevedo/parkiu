const PermissionRepository = require('../../../src/infrastructure/repositories/permissionRepository');
const Permission = require('../../../src/infrastructure/database/models/Permission');

jest.mock('../../../src/infrastructure/database/models/Permission');

describe('PermissionRepository', () => {
  let repository;

  beforeEach(() => {
    repository = new PermissionRepository();
    jest.clearAllMocks();
  });

  describe('getAll', () => {
    it('should get all permissions without filters', async () => {
      const mockPermissions = [
        { code: 'CAN_VIEW_USERS', name: 'Ver Usuarios', category: 'users' },
        { code: 'CAN_EDIT_USERS', name: 'Editar Usuarios', category: 'users' }
      ];

      Permission.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockPermissions)
      });

      const result = await repository.getAll();

      expect(Permission.find).toHaveBeenCalledWith({});
      expect(result).toEqual(mockPermissions);
    });

    it('should get permissions with filters', async () => {
      const mockPermissions = [
        { code: 'CAN_VIEW_USERS', category: 'users', isActive: true }
      ];

      Permission.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockPermissions)
      });

      const result = await repository.getAll({ category: 'users', isActive: true });

      expect(Permission.find).toHaveBeenCalledWith({ category: 'users', isActive: true });
      expect(result).toEqual(mockPermissions);
    });

    it('should sort by category, order, and name', async () => {
      const mockSort = jest.fn().mockReturnThis();
      
      Permission.find.mockReturnValue({
        sort: mockSort,
        lean: jest.fn().mockResolvedValue([])
      });

      await repository.getAll();

      expect(mockSort).toHaveBeenCalledWith({ category: 1, order: 1, name: 1 });
    });

    it('should handle errors', async () => {
      Permission.find.mockImplementation(() => {
        throw new Error('Database error');
      });

      await expect(repository.getAll())
        .rejects
        .toThrow('Error obteniendo permisos: Database error');
    });
  });

  describe('getByCode', () => {
    it('should get permission by code', async () => {
      const mockPermission = {
        code: 'CAN_VIEW_USERS',
        name: 'Ver Usuarios',
        isActive: true
      };

      Permission.findOne.mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockPermission)
      });

      const result = await repository.getByCode('CAN_VIEW_USERS');

      expect(Permission.findOne).toHaveBeenCalledWith({ code: 'CAN_VIEW_USERS', isActive: true });
      expect(result).toEqual(mockPermission);
    });

    it('should return null if not found', async () => {
      Permission.findOne.mockReturnValue({
        lean: jest.fn().mockResolvedValue(null)
      });

      const result = await repository.getByCode('INVALID_CODE');

      expect(result).toBeNull();
    });

    it('should handle errors', async () => {
      Permission.findOne.mockImplementation(() => {
        throw new Error('Database error');
      });

      await expect(repository.getByCode('CODE'))
        .rejects
        .toThrow('Error obteniendo permiso por código: Database error');
    });
  });

  describe('getByCategory', () => {
    it('should get permissions by category', async () => {
      const mockPermissions = [
        { code: 'CAN_VIEW_USERS', category: 'users' },
        { code: 'CAN_EDIT_USERS', category: 'users' }
      ];

      Permission.getByCategory = jest.fn().mockResolvedValue(mockPermissions);

      const result = await repository.getByCategory('users');

      expect(Permission.getByCategory).toHaveBeenCalledWith('users');
      expect(result).toEqual(mockPermissions);
    });

    it('should return empty array if no permissions in category', async () => {
      Permission.getByCategory = jest.fn().mockResolvedValue([]);

      const result = await repository.getByCategory('nonexistent');

      expect(result).toEqual([]);
    });

    it('should handle errors', async () => {
      Permission.getByCategory = jest.fn().mockRejectedValue(new Error('Database error'));

      await expect(repository.getByCategory('users'))
        .rejects
        .toThrow('Error obteniendo permisos por categoría: Database error');
    });
  });

  describe('validateCodes', () => {
    it('should validate permission codes', async () => {
      const codes = ['CAN_VIEW_USERS', 'CAN_EDIT_USERS'];
      const mockValidation = {
        valid: true,
        validCodes: codes,
        invalidCodes: []
      };

      Permission.validateCodes = jest.fn().mockResolvedValue(mockValidation);

      const result = await repository.validateCodes(codes);

      expect(Permission.validateCodes).toHaveBeenCalledWith(codes);
      expect(result).toEqual(mockValidation);
    });

    it('should return empty validation for empty array', async () => {
      const result = await repository.validateCodes([]);

      expect(result).toEqual({
        valid: true,
        validCodes: [],
        invalidCodes: []
      });
    });

    it('should return empty validation for non-array', async () => {
      const result = await repository.validateCodes(null);

      expect(result).toEqual({
        valid: true,
        validCodes: [],
        invalidCodes: []
      });
    });

    it('should handle validation with invalid codes', async () => {
      const codes = ['CAN_VIEW_USERS', 'INVALID_CODE'];
      const mockValidation = {
        valid: false,
        validCodes: ['CAN_VIEW_USERS'],
        invalidCodes: ['INVALID_CODE']
      };

      Permission.validateCodes = jest.fn().mockResolvedValue(mockValidation);

      const result = await repository.validateCodes(codes);

      expect(result.valid).toBe(false);
      expect(result.invalidCodes).toContain('INVALID_CODE');
    });

    it('should handle errors', async () => {
      Permission.validateCodes = jest.fn().mockRejectedValue(new Error('Validation error'));

      await expect(repository.validateCodes(['CODE']))
        .rejects
        .toThrow('Error validando códigos de permisos: Validation error');
    });
  });

  describe('getAllCategories', () => {
    it('should get all distinct categories', async () => {
      const mockCategories = ['users', 'parking', 'analytics', 'devices'];

      Permission.distinct = jest.fn().mockResolvedValue(mockCategories);

      const result = await repository.getAllCategories();

      expect(Permission.distinct).toHaveBeenCalledWith('category');
      expect(result).toEqual(mockCategories);
    });

    it('should return empty array if no categories', async () => {
      Permission.distinct = jest.fn().mockResolvedValue([]);

      const result = await repository.getAllCategories();

      expect(result).toEqual([]);
    });

    it('should handle errors', async () => {
      Permission.distinct = jest.fn().mockRejectedValue(new Error('Database error'));

      await expect(repository.getAllCategories())
        .rejects
        .toThrow('Error obteniendo categorías: Database error');
    });
  });

  describe('create', () => {
    it('should create new permission', async () => {
      const permissionData = {
        code: 'CAN_NEW_PERMISSION',
        name: 'Nueva Permiso',
        category: 'test'
      };

      const mockCreated = {
        ...permissionData,
        _id: '1',
        toObject: jest.fn().mockReturnValue(permissionData)
      };

      Permission.create = jest.fn().mockResolvedValue(mockCreated);

      const result = await repository.create(permissionData);

      expect(Permission.create).toHaveBeenCalledWith(permissionData);
      expect(result).toEqual(permissionData);
    });

    it('should handle errors', async () => {
      Permission.create = jest.fn().mockRejectedValue(new Error('Validation error'));

      await expect(repository.create({}))
        .rejects
        .toThrow('Error creando permiso: Validation error');
    });
  });

  describe('updateByCode', () => {
    it('should update permission by code', async () => {
      const updateData = { name: 'Nombre Actualizado' };
      const mockUpdated = {
        code: 'CAN_VIEW_USERS',
        name: 'Nombre Actualizado'
      };

      Permission.findOneAndUpdate = jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockUpdated)
      });

      const result = await repository.updateByCode('CAN_VIEW_USERS', updateData);

      expect(Permission.findOneAndUpdate).toHaveBeenCalledWith(
        { code: 'CAN_VIEW_USERS' },
        updateData,
        { new: true, runValidators: true }
      );
      expect(result).toEqual(mockUpdated);
    });

    it('should return null if not found', async () => {
      Permission.findOneAndUpdate = jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue(null)
      });

      const result = await repository.updateByCode('INVALID_CODE', {});

      expect(result).toBeNull();
    });

    it('should handle errors', async () => {
      Permission.findOneAndUpdate = jest.fn().mockImplementation(() => {
        throw new Error('Update error');
      });

      await expect(repository.updateByCode('CODE', {}))
        .rejects
        .toThrow('Error actualizando permiso: Update error');
    });
  });

  describe('deleteByCode', () => {
    it('should delete permission by code', async () => {
      Permission.deleteOne = jest.fn().mockResolvedValue({ deletedCount: 1 });

      const result = await repository.deleteByCode('CAN_VIEW_USERS');

      expect(Permission.deleteOne).toHaveBeenCalledWith({ code: 'CAN_VIEW_USERS' });
      expect(result).toBe(true);
    });

    it('should return false if not found', async () => {
      Permission.deleteOne = jest.fn().mockResolvedValue({ deletedCount: 0 });

      const result = await repository.deleteByCode('INVALID_CODE');

      expect(result).toBe(false);
    });

    it('should handle errors', async () => {
      Permission.deleteOne = jest.fn().mockRejectedValue(new Error('Delete error'));

      await expect(repository.deleteByCode('CODE'))
        .rejects
        .toThrow('Error eliminando permiso: Delete error');
    });
  });

  describe('existsByCode', () => {
    it('should return true if permission exists', async () => {
      Permission.countDocuments = jest.fn().mockResolvedValue(1);

      const result = await repository.existsByCode('CAN_VIEW_USERS');

      expect(Permission.countDocuments).toHaveBeenCalledWith({ code: 'CAN_VIEW_USERS' });
      expect(result).toBe(true);
    });

    it('should return false if permission does not exist', async () => {
      Permission.countDocuments = jest.fn().mockResolvedValue(0);

      const result = await repository.existsByCode('INVALID_CODE');

      expect(result).toBe(false);
    });

    it('should handle errors', async () => {
      Permission.countDocuments = jest.fn().mockRejectedValue(new Error('Database error'));

      await expect(repository.existsByCode('CODE'))
        .rejects
        .toThrow('Error verificando existencia de permiso: Database error');
    });
  });

  describe('count', () => {
    it('should count all permissions', async () => {
      Permission.countDocuments = jest.fn().mockResolvedValue(25);

      const result = await repository.count();

      expect(Permission.countDocuments).toHaveBeenCalledWith({});
      expect(result).toBe(25);
    });

    it('should count with filters', async () => {
      Permission.countDocuments = jest.fn().mockResolvedValue(10);

      const result = await repository.count({ category: 'users' });

      expect(Permission.countDocuments).toHaveBeenCalledWith({ category: 'users' });
      expect(result).toBe(10);
    });

    it('should handle errors', async () => {
      Permission.countDocuments = jest.fn().mockRejectedValue(new Error('Database error'));

      await expect(repository.count())
        .rejects
        .toThrow('Error contando permisos: Database error');
    });
  });
});

