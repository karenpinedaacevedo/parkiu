const GetAllUsersHandler = require('../../../src/core/services/features/user/queries/getAllUsersQuery/getAllUsersHandler');
const User = require('../../../src/core/domain/user');
const UserMapper = require('../../../src/core/services/mapping/userMapper');

jest.mock('../../../src/core/services/mapping/userMapper');

describe('GetAllUsersHandler', () => {
  let handler;
  let mockUserRepository;

  beforeEach(() => {
    mockUserRepository = {
      getAll: jest.fn()
    };
    handler = new GetAllUsersHandler(mockUserRepository);
    jest.clearAllMocks();
    jest.spyOn(console, 'log').mockImplementation();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('handle', () => {
    it('should return all users with pagination', async () => {
      const query = {
        pageSize: 10,
        lastVisible: null
      };

      const mockUsers = [
        new User({
          id: '1',
          username: 'user1',
          email: 'user1@example.com',
          name: 'User',
          lastName: 'One',
          role: 'USER'
        }),
        new User({
          id: '2',
          username: 'user2',
          email: 'user2@example.com',
          name: 'User',
          lastName: 'Two',
          role: 'ADMIN'
        })
      ];

      const mockResult = {
        users: mockUsers,
        lastVisible: null
      };

      mockUserRepository.getAll.mockResolvedValue(mockResult);

      UserMapper.toClient.mockImplementation((user) => ({
        id: user.id,
        username: user.username,
        email: user.email,
        name: user.name,
        lastName: user.lastName,
        role: user.role,
        isActive: true
      }));

      const result = await handler.handle(query);

      expect(mockUserRepository.getAll).toHaveBeenCalledWith(1000, null);
      expect(result.users).toHaveLength(2);
      expect(result.total).toBe(2);
    });

    it('should filter by role (case-insensitive)', async () => {
      const query = {
        filters: {
          role: 'admin',
          page: 1,
          limit: 10
        }
      };

      const mockUsers = [
        new User({ id: '1', username: 'admin1', role: 'ADMIN' }),
        new User({ id: '2', username: 'user1', role: 'USER' }),
        new User({ id: '3', username: 'admin2', role: 'ADMIN' })
      ];

      mockUserRepository.getAll.mockResolvedValue({ users: mockUsers });

      UserMapper.toClient.mockImplementation((user) => ({
        id: user.id,
        username: user.username,
        role: user.role,
        isActive: true,
        name: 'Test',
        lastName: 'User',
        email: 'test@test.com'
      }));

      const result = await handler.handle(query);

      expect(result.users).toHaveLength(2);
      expect(result.users.every(u => u.role === 'ADMIN')).toBe(true);
      expect(result.total).toBe(2);
    });

    it('should filter by isActive', async () => {
      const query = {
        filters: {
          isActive: true,
          page: 1,
          limit: 10
        }
      };

      const mockUsers = [
        new User({ id: '1', username: 'user1' }),
        new User({ id: '2', username: 'user2' }),
        new User({ id: '3', username: 'user3' })
      ];

      mockUserRepository.getAll.mockResolvedValue({ users: mockUsers });

      UserMapper.toClient.mockImplementation((user) => {
        return {
          id: user.id,
          username: user.username,
          role: 'USER',
          isActive: user.id === '1', // Solo user1 está activo
          name: 'Test',
          lastName: 'User',
          email: 'test@test.com'
        };
      });

      const result = await handler.handle(query);

      expect(result.users).toHaveLength(1);
      expect(result.users[0].isActive).toBe(true);
      expect(result.users[0].id).toBe('1');
    });

    it('should filter by searchTerm (name)', async () => {
      const query = {
        filters: {
          searchTerm: 'Juan',
          page: 1,
          limit: 10
        }
      };

      const mockUsers = [
        new User({ id: '1', username: 'user1' }),
        new User({ id: '2', username: 'user2' }),
        new User({ id: '3', username: 'user3' })
      ];

      mockUserRepository.getAll.mockResolvedValue({ users: mockUsers });

      UserMapper.toClient.mockImplementation((user) => ({
        id: user.id,
        username: user.username,
        role: 'USER',
        isActive: true,
        name: user.id === '1' ? 'Juan' : 'Pedro',
        lastName: 'Pérez',
        email: 'test@test.com'
      }));

      const result = await handler.handle(query);

      expect(result.users).toHaveLength(1);
      expect(result.users[0].name).toBe('Juan');
    });

    it('should filter by searchTerm (lastName)', async () => {
      const query = {
        filters: {
          searchTerm: 'García',
          page: 1,
          limit: 10
        }
      };

      const mockUsers = [
        new User({ id: '1', username: 'user1' }),
        new User({ id: '2', username: 'user2' })
      ];

      mockUserRepository.getAll.mockResolvedValue({ users: mockUsers });

      UserMapper.toClient.mockImplementation((user) => ({
        id: user.id,
        username: user.username,
        role: 'USER',
        isActive: true,
        name: 'Test',
        lastName: user.id === '1' ? 'García' : 'Pérez',
        email: 'test@test.com'
      }));

      const result = await handler.handle(query);

      expect(result.users).toHaveLength(1);
      expect(result.users[0].lastName).toBe('García');
    });

    it('should filter by searchTerm (email)', async () => {
      const query = {
        filters: {
          searchTerm: 'admin@',
          page: 1,
          limit: 10
        }
      };

      const mockUsers = [
        new User({ id: '1', username: 'user1' }),
        new User({ id: '2', username: 'user2' })
      ];

      mockUserRepository.getAll.mockResolvedValue({ users: mockUsers });

      UserMapper.toClient.mockImplementation((user) => ({
        id: user.id,
        username: user.username,
        role: 'USER',
        isActive: true,
        name: 'Test',
        lastName: 'User',
        email: user.id === '1' ? 'admin@test.com' : 'user@test.com'
      }));

      const result = await handler.handle(query);

      expect(result.users).toHaveLength(1);
      expect(result.users[0].email).toContain('admin@');
    });

    it('should filter by searchTerm (username)', async () => {
      const query = {
        filters: {
          searchTerm: 'johndoe',
          page: 1,
          limit: 10
        }
      };

      const mockUsers = [
        new User({ id: '1', username: 'johndoe' }),
        new User({ id: '2', username: 'janedoe' })
      ];

      mockUserRepository.getAll.mockResolvedValue({ users: mockUsers });

      UserMapper.toClient.mockImplementation((user) => ({
        id: user.id,
        username: user.username,
        role: 'USER',
        isActive: true,
        name: 'Test',
        lastName: 'User',
        email: 'test@test.com'
      }));

      const result = await handler.handle(query);

      expect(result.users).toHaveLength(1);
      expect(result.users[0].username).toBe('johndoe');
    });

    it('should normalize search text (remove accents)', async () => {
      const query = {
        filters: {
          searchTerm: 'Pérez',
          page: 1,
          limit: 10
        }
      };

      const mockUsers = [
        new User({ id: '1', username: 'user1' }),
        new User({ id: '2', username: 'user2' })
      ];

      mockUserRepository.getAll.mockResolvedValue({ users: mockUsers });

      UserMapper.toClient.mockImplementation((user) => ({
        id: user.id,
        username: user.username,
        role: 'USER',
        isActive: true,
        name: 'Test',
        lastName: user.id === '1' ? 'Pérez' : 'García',
        email: 'test@test.com'
      }));

      const result = await handler.handle(query);

      expect(result.users).toHaveLength(1);
    });

    it('should combine multiple filters', async () => {
      const query = {
        filters: {
          role: 'ADMIN',
          isActive: true,
          searchTerm: 'admin',
          page: 1,
          limit: 10
        }
      };

      const mockUsers = [
        new User({ id: '1', username: 'admin1' }),
        new User({ id: '2', username: 'admin2' }),
        new User({ id: '3', username: 'user1' })
      ];

      mockUserRepository.getAll.mockResolvedValue({ users: mockUsers });

      UserMapper.toClient.mockImplementation((user) => ({
        id: user.id,
        username: user.username,
        role: user.username.includes('admin') ? 'ADMIN' : 'USER',
        isActive: user.id === '1' || user.id === '2',
        name: 'Test',
        lastName: 'User',
        email: 'test@test.com'
      }));

      const result = await handler.handle(query);

      expect(result.users).toHaveLength(2);
      expect(result.users.every(u => u.role === 'ADMIN' && u.isActive && u.username.includes('admin'))).toBe(true);
    });

    it('should paginate results correctly', async () => {
      const query = {
        filters: {
          page: 2,
          limit: 2
        }
      };

      const mockUsers = [
        new User({ id: '1', username: 'user1' }),
        new User({ id: '2', username: 'user2' }),
        new User({ id: '3', username: 'user3' }),
        new User({ id: '4', username: 'user4' }),
        new User({ id: '5', username: 'user5' })
      ];

      mockUserRepository.getAll.mockResolvedValue({ users: mockUsers });

      UserMapper.toClient.mockImplementation((user) => ({
        id: user.id,
        username: user.username,
        role: 'USER',
        isActive: true,
        name: 'Test',
        lastName: 'User',
        email: 'test@test.com'
      }));

      const result = await handler.handle(query);

      expect(result.users).toHaveLength(2);
      expect(result.users[0].id).toBe('3'); // Índice 2
      expect(result.users[1].id).toBe('4'); // Índice 3
      expect(result.page).toBe(2);
      expect(result.limit).toBe(2);
      expect(result.total).toBe(5);
    });

    it('should handle default pagination parameters', async () => {
      const query = {};

      const mockUsers = [
        new User({
          id: '1',
          username: 'user1',
          email: 'user1@example.com'
        })
      ];

      const mockResult = {
        users: mockUsers,
        lastVisible: null
      };

      mockUserRepository.getAll.mockResolvedValue(mockResult);

      UserMapper.toClient.mockImplementation((user) => ({
        id: user.id,
        username: user.username,
        email: user.email,
        role: 'USER',
        isActive: true,
        name: 'Test',
        lastName: 'User'
      }));

      const result = await handler.handle(query);

      expect(mockUserRepository.getAll).toHaveBeenCalledWith(1000, null);
      expect(result.users).toHaveLength(1);
    });

    it('should return empty array when no users exist', async () => {
      const query = {
        pageSize: 10,
        lastVisible: null
      };

      const mockResult = {
        users: [],
        lastVisible: null
      };

      mockUserRepository.getAll.mockResolvedValue(mockResult);

      const result = await handler.handle(query);

      expect(result.users).toHaveLength(0);
      expect(result.lastVisible).toBeNull();
    });

    it('should return empty array when filters match no users', async () => {
      const query = {
        filters: {
          role: 'SUPERADMIN',
          page: 1,
          limit: 10
        }
      };

      const mockUsers = [
        new User({ id: '1', username: 'user1' }),
        new User({ id: '2', username: 'user2' })
      ];

      mockUserRepository.getAll.mockResolvedValue({ users: mockUsers });

      UserMapper.toClient.mockImplementation((user) => ({
        id: user.id,
        username: user.username,
        role: 'USER',
        isActive: true,
        name: 'Test',
        lastName: 'User',
        email: 'test@test.com'
      }));

      const result = await handler.handle(query);

      expect(result.users).toHaveLength(0);
      expect(result.total).toBe(0);
    });

    it('should handle repository errors', async () => {
      const query = {
        pageSize: 10,
        lastVisible: null
      };

      mockUserRepository.getAll.mockRejectedValue(new Error('Database error'));

      await expect(handler.handle(query)).rejects.toThrow('Database error');
    });
  });
});