const UserRepository = require('../../../src/infrastructure/repositories/userRepository');
const User = require('../../../src/infrastructure/database/models/User');
const UserMapper = require('../../../src/core/services/mapping/userMapper');

jest.mock('../../../src/infrastructure/database/models/User');
jest.mock('../../../src/core/services/mapping/userMapper');

describe('UserRepository', () => {
  let repository;

  beforeEach(() => {
    repository = new UserRepository();
    jest.clearAllMocks();
  });

  describe('getByUsername', () => {
    it('should get user by username successfully', async () => {
      const mockUser = { _id: 'user-123', username: 'testuser', email: 'test@example.com' };
      const mockDomainUser = { id: 'user-123', username: 'testuser', email: 'test@example.com' };

      User.findOne = jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockUser)
      });
      UserMapper.toDomain = jest.fn().mockReturnValue(mockDomainUser);

      const result = await repository.getByUsername('testuser');

      expect(User.findOne).toHaveBeenCalledWith({ username: 'testuser' });
      expect(UserMapper.toDomain).toHaveBeenCalledWith(mockUser);
      expect(result).toEqual(mockDomainUser);
    });

    it('should return null if user not found', async () => {
      User.findOne = jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue(null)
      });

      const result = await repository.getByUsername('nonexistent');

      expect(result).toBeNull();
      expect(UserMapper.toDomain).not.toHaveBeenCalled();
    });

    it('should handle errors', async () => {
      User.findOne = jest.fn().mockReturnValue({
        lean: jest.fn().mockRejectedValue(new Error('DB Error'))
      });

      await expect(repository.getByUsername('testuser')).rejects.toThrow('Error obteniendo usuario por username');
    });
  });

  describe('getByEmail', () => {
    it('should get user by email successfully', async () => {
      const mockUser = { _id: 'user-123', email: 'test@example.com' };
      const mockDomainUser = { id: 'user-123', email: 'test@example.com' };

      User.findOne = jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockUser)
      });
      UserMapper.toDomain = jest.fn().mockReturnValue(mockDomainUser);

      const result = await repository.getByEmail('test@example.com');

      expect(User.findOne).toHaveBeenCalledWith({ email: 'test@example.com' });
      expect(result).toEqual(mockDomainUser);
    });
  });

  describe('create', () => {
    it('should create user successfully', async () => {
      const userData = { username: 'newuser', email: 'new@example.com', password: 'hashed' };
      const savedUser = { _id: 'user-new', ...userData, toObject: jest.fn().mockReturnValue({ _id: 'user-new', ...userData }) };
      const mockDomainUser = { id: 'user-new', ...userData };

      User.mockImplementation(() => ({
        save: jest.fn().mockResolvedValue(savedUser)
      }));
      UserMapper.toDomain = jest.fn().mockReturnValue(mockDomainUser);

      const result = await repository.create(userData);

      expect(result).toEqual(mockDomainUser);
    });

    it('should handle duplicate key error', async () => {
      const userData = { username: 'duplicate', email: 'test@example.com' };
      const duplicateError = { code: 11000, keyPattern: { username: 1 } };

      User.mockImplementation(() => ({
        save: jest.fn().mockRejectedValue(duplicateError)
      }));

      await expect(repository.create(userData)).rejects.toThrow('Usuario con este username ya existe');
    });
  });

  describe('getById', () => {
    it('should get user by id successfully', async () => {
      const mockUser = { _id: 'user-123', username: 'testuser' };
      const mockDomainUser = { id: 'user-123', username: 'testuser' };

      User.findById = jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockUser)
      });
      UserMapper.toDomain = jest.fn().mockReturnValue(mockDomainUser);

      const result = await repository.getById('user-123');

      expect(User.findById).toHaveBeenCalledWith('user-123');
      expect(result).toEqual(mockDomainUser);
    });

    it('should return null if user not found', async () => {
      User.findById = jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue(null)
      });

      const result = await repository.getById('nonexistent');

      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('should update user successfully', async () => {
      const updateData = { name: 'Updated Name' };
      const updatedUser = { _id: 'user-123', name: 'Updated Name', lastModifiedDate: expect.any(Date) };
      const mockDomainUser = { id: 'user-123', name: 'Updated Name' };

      User.findByIdAndUpdate = jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue(updatedUser)
      });
      UserMapper.toDomain = jest.fn().mockReturnValue(mockDomainUser);

      const result = await repository.update('user-123', updateData);

      expect(User.findByIdAndUpdate).toHaveBeenCalledWith(
        'user-123',
        expect.objectContaining({
          $set: expect.objectContaining(updateData)
        }),
        { new: true, runValidators: true }
      );
      expect(result).toEqual(mockDomainUser);
    });

    it('should throw error if user not found', async () => {
      User.findByIdAndUpdate = jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue(null)
      });

      await expect(repository.update('nonexistent', { name: 'Test' })).rejects.toThrow('Usuario no encontrado');
    });
  });

  describe('delete', () => {
    it('should delete user successfully', async () => {
      User.findByIdAndDelete = jest.fn().mockResolvedValue({ _id: 'user-123' });

      const result = await repository.delete('user-123');

      expect(User.findByIdAndDelete).toHaveBeenCalledWith('user-123');
      expect(result).toBe(true);
    });

    it('should throw error if user not found', async () => {
      User.findByIdAndDelete = jest.fn().mockResolvedValue(null);

      await expect(repository.delete('nonexistent')).rejects.toThrow('Usuario no encontrado');
    });
  });

  describe('count', () => {
    it('should count users successfully', async () => {
      User.countDocuments = jest.fn().mockResolvedValue(42);

      const result = await repository.count();

      expect(User.countDocuments).toHaveBeenCalled();
      expect(result).toBe(42);
    });
  });

  describe('existsByUsername', () => {
    it('should return true if username exists', async () => {
      User.countDocuments = jest.fn().mockResolvedValue(1);

      const result = await repository.existsByUsername('existinguser');

      expect(User.countDocuments).toHaveBeenCalledWith({ username: 'existinguser' });
      expect(result).toBe(true);
    });

    it('should return false if username does not exist', async () => {
      User.countDocuments = jest.fn().mockResolvedValue(0);

      const result = await repository.existsByUsername('nonexistent');

      expect(result).toBe(false);
    });
  });

  describe('existsByEmail', () => {
    it('should return true if email exists', async () => {
      User.countDocuments = jest.fn().mockResolvedValue(1);

      const result = await repository.existsByEmail('existing@example.com');

      expect(User.countDocuments).toHaveBeenCalledWith({ email: 'existing@example.com' });
      expect(result).toBe(true);
    });

    it('should return false if email does not exist', async () => {
      User.countDocuments = jest.fn().mockResolvedValue(0);

      const result = await repository.existsByEmail('nonexistent@example.com');

      expect(result).toBe(false);
    });
  });

  describe('getActiveUsers', () => {
    it('should get active users successfully', async () => {
      const mockUsers = [
        { _id: 'user-1', isActive: true },
        { _id: 'user-2', isActive: true }
      ];
      const mockDomainUsers = [
        { id: 'user-1', isActive: true },
        { id: 'user-2', isActive: true }
      ];

      User.find = jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockUsers)
      });
      UserMapper.toDomain = jest.fn()
        .mockReturnValueOnce(mockDomainUsers[0])
        .mockReturnValueOnce(mockDomainUsers[1]);

      const result = await repository.getActiveUsers();

      expect(User.find).toHaveBeenCalledWith({ isActive: true });
      expect(result).toEqual(mockDomainUsers);
    });
  });

  describe('getAllForExport', () => {
    it('should get all users for export with filters', async () => {
      const mockUsers = [{ _id: 'user-1' }, { _id: 'user-2' }];

      User.find = jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockUsers)
      });

      const result = await repository.getAllForExport({ isActive: true, role: 'ADMIN' });

      expect(User.find).toHaveBeenCalledWith(
        expect.objectContaining({ isActive: true, role: 'ADMIN' })
      );
      expect(result).toEqual(mockUsers);
    });

    it('should only get active users by default', async () => {
      User.find = jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue([])
      });

      await repository.getAllForExport({});

      expect(User.find).toHaveBeenCalledWith(
        expect.objectContaining({ isActive: true })
      );
    });
  });
});
