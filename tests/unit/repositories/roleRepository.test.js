const RoleRepository = require('../../../src/infrastructure/repositories/roleRepository');
const Role = require('../../../src/infrastructure/database/models/Role');

jest.mock('../../../src/infrastructure/database/models/Role');

describe('RoleRepository', () => {
  let repository;

  beforeEach(() => {
    repository = new RoleRepository();
    jest.clearAllMocks();
  });

  describe('getAll', () => {
    it('should get all roles', async () => {
      const mockRoles = [
        { _id: '1', code: 'ADMIN', name: 'Administrador', level: 1 },
        { _id: '2', code: 'USER', name: 'Usuario', level: 2 }
      ];

      Role.find.mockReturnValue({
        sort: jest.fn().mockReturnValue({
          lean: jest.fn().mockResolvedValue(mockRoles)
        })
      });

      const result = await repository.getAll();

      expect(Role.find).toHaveBeenCalledWith({});
      expect(result).toEqual(mockRoles);
    });

    it('should apply filters', async () => {
      Role.find.mockReturnValue({
        sort: jest.fn().mockReturnValue({
          lean: jest.fn().mockResolvedValue([])
        })
      });

      await repository.getAll({ isActive: true });

      expect(Role.find).toHaveBeenCalledWith({ isActive: true });
    });

    it('should handle errors', async () => {
      Role.find.mockImplementation(() => {
        throw new Error('Database error');
      });

      await expect(repository.getAll())
        .rejects
        .toThrow('Error obteniendo roles: Database error');
    });
  });

  describe('getByCode', () => {
    it('should get role by code', async () => {
      const mockRole = { _id: '1', code: 'ADMIN', name: 'Administrador' };

      Role.findOne.mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockRole)
      });

      const result = await repository.getByCode('ADMIN');

      expect(Role.findOne).toHaveBeenCalledWith({ code: 'ADMIN', isActive: true });
      expect(result).toEqual(mockRole);
    });

    it('should return null if not found', async () => {
      Role.findOne.mockReturnValue({
        lean: jest.fn().mockResolvedValue(null)
      });

      const result = await repository.getByCode('NONEXISTENT');

      expect(result).toBeNull();
    });

    it('should handle errors', async () => {
      Role.findOne.mockImplementation(() => {
        throw new Error('Database error');
      });

      await expect(repository.getByCode('ADMIN'))
        .rejects
        .toThrow('Error obteniendo rol por código: Database error');
    });
  });

  describe('getById', () => {
    it('should get role by id', async () => {
      const mockRole = { _id: '507f1f77bcf86cd799439011', code: 'ADMIN' };

      Role.findById.mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockRole)
      });

      const result = await repository.getById('507f1f77bcf86cd799439011');

      expect(Role.findById).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
      expect(result).toEqual(mockRole);
    });

    it('should handle errors', async () => {
      Role.findById.mockImplementation(() => {
        throw new Error('Invalid ID');
      });

      await expect(repository.getById('invalid'))
        .rejects
        .toThrow('Error obteniendo rol por ID: Invalid ID');
    });
  });

  describe('create', () => {
    it('should create a role', async () => {
      const roleData = {
        code: 'MANAGER',
        name: 'Manager',
        permissions: ['CAN_VIEW_USERS']
      };

      const mockCreated = {
        _id: '1',
        ...roleData,
        toObject: jest.fn().mockReturnValue({ _id: '1', ...roleData })
      };

      Role.create.mockResolvedValue(mockCreated);

      const result = await repository.create(roleData);

      expect(Role.create).toHaveBeenCalledWith(roleData);
      expect(result).toEqual({ _id: '1', ...roleData });
    });

    it('should handle create errors', async () => {
      Role.create.mockRejectedValue(new Error('Duplicate key'));

      await expect(repository.create({}))
        .rejects
        .toThrow('Error creando rol: Duplicate key');
    });
  });

  describe('updateByCode', () => {
    it('should update role by code', async () => {
      const updateData = { name: 'Updated Name' };
      const mockUpdated = { _id: '1', code: 'ADMIN', name: 'Updated Name' };

      Role.findOneAndUpdate.mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockUpdated)
      });

      const result = await repository.updateByCode('ADMIN', updateData);

      expect(Role.findOneAndUpdate).toHaveBeenCalledWith(
        { code: 'ADMIN' },
        updateData,
        { new: true, runValidators: true }
      );
      expect(result).toEqual(mockUpdated);
    });

    it('should handle errors', async () => {
      Role.findOneAndUpdate.mockImplementation(() => {
        throw new Error('Update failed');
      });

      await expect(repository.updateByCode('ADMIN', {}))
        .rejects
        .toThrow('Error actualizando rol: Update failed');
    });
  });

  describe('updateById', () => {
    it('should update role by id', async () => {
      const updateData = { name: 'Updated Name' };
      const mockUpdated = { _id: '507f1f77bcf86cd799439011', name: 'Updated Name' };

      Role.findByIdAndUpdate.mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockUpdated)
      });

      const result = await repository.updateById('507f1f77bcf86cd799439011', updateData);

      expect(Role.findByIdAndUpdate).toHaveBeenCalledWith(
        '507f1f77bcf86cd799439011',
        updateData,
        { new: true, runValidators: true }
      );
      expect(result).toEqual(mockUpdated);
    });
  });

  describe('deleteByCode', () => {
    it('should delete role by code', async () => {
      Role.deleteOne.mockResolvedValue({ deletedCount: 1 });

      const result = await repository.deleteByCode('CUSTOM_ROLE');

      expect(Role.deleteOne).toHaveBeenCalledWith({ code: 'CUSTOM_ROLE', isSystem: false });
      expect(result).toBe(true);
    });

    it('should return false if not deleted', async () => {
      Role.deleteOne.mockResolvedValue({ deletedCount: 0 });

      const result = await repository.deleteByCode('NONEXISTENT');

      expect(result).toBe(false);
    });

    it('should handle errors', async () => {
      Role.deleteOne.mockRejectedValue(new Error('Delete failed'));

      await expect(repository.deleteByCode('ADMIN'))
        .rejects
        .toThrow('Error eliminando rol: Delete failed');
    });
  });


  describe('existsByCode', () => {
    it('should return true if role exists', async () => {
      Role.countDocuments.mockResolvedValue(1);

      const result = await repository.existsByCode('ADMIN');

      expect(Role.countDocuments).toHaveBeenCalledWith({ code: 'ADMIN' });
      expect(result).toBe(true);
    });

    it('should return false if role does not exist', async () => {
      Role.countDocuments.mockResolvedValue(0);

      const result = await repository.existsByCode('NONEXISTENT');

      expect(result).toBe(false);
    });
  });

  describe('count', () => {
    it('should count all roles', async () => {
      Role.countDocuments.mockResolvedValue(10);

      const result = await repository.count();

      expect(Role.countDocuments).toHaveBeenCalledWith({});
      expect(result).toBe(10);
    });

    it('should count with filters', async () => {
      Role.countDocuments.mockResolvedValue(3);

      const result = await repository.count({ isActive: true });

      expect(Role.countDocuments).toHaveBeenCalledWith({ isActive: true });
      expect(result).toBe(3);
    });
  });

  describe('getSystemRoles', () => {
    it('should get system roles', async () => {
      const mockRoles = [
        { _id: '1', code: 'ADMIN', isSystem: true, isActive: true }
      ];

      Role.find.mockReturnValue({
        sort: jest.fn().mockReturnValue({
          lean: jest.fn().mockResolvedValue(mockRoles)
        })
      });

      const result = await repository.getSystemRoles();

      expect(Role.find).toHaveBeenCalledWith({ isSystem: true, isActive: true });
      expect(result).toEqual(mockRoles);
    });
  });
});

