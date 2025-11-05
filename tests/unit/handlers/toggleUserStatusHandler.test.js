const ToggleUserStatusHandler = require('../../../src/core/services/features/user/command/toggleUserStatusCommand/toggleUserStatusHandler');
const UserNotFoundError = require('../../../src/core/errors/userNotFoundError');

describe('ToggleUserStatusHandler', () => {
  let handler;
  let mockUserRepository;

  beforeEach(() => {
    mockUserRepository = {
      getById: jest.fn(),
      update: jest.fn()
    };

    handler = new ToggleUserStatusHandler(mockUserRepository);

    // Mock console.log para evitar output en tests
    jest.spyOn(console, 'log').mockImplementation();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('handle', () => {
    it('debe cambiar el estado de activo a inactivo', async () => {
      const userId = 'user123';
      const mockCommand = { getUserId: () => userId };

      const currentUser = {
        id: userId,
        username: 'testuser',
        email: 'test@example.com',
        name: 'Test',
        lastName: 'User',
        role: 'USER',
        isActive: true,
        permissions: [],
        createdDate: new Date(),
        lastModifiedDate: new Date()
      };

      const updatedUser = { ...currentUser, isActive: false };

      mockUserRepository.getById.mockResolvedValue(currentUser);
      mockUserRepository.update.mockResolvedValue(updatedUser);

      const result = await handler.handle(mockCommand);

      expect(mockUserRepository.getById).toHaveBeenCalledWith(userId);
      expect(mockUserRepository.update).toHaveBeenCalledWith(userId, { isActive: false });
      expect(result.isActive).toBe(false);
      expect(result.username).toBe('testuser');
    });

    it('debe cambiar el estado de inactivo a activo', async () => {
      const userId = 'user456';
      const mockCommand = { getUserId: () => userId };

      const currentUser = {
        id: userId,
        username: 'inactiveuser',
        email: 'inactive@example.com',
        name: 'Inactive',
        lastName: 'User',
        role: 'USER',
        isActive: false,
        permissions: [],
        createdDate: new Date(),
        lastModifiedDate: new Date()
      };

      const updatedUser = { ...currentUser, isActive: true };

      mockUserRepository.getById.mockResolvedValue(currentUser);
      mockUserRepository.update.mockResolvedValue(updatedUser);

      const result = await handler.handle(mockCommand);

      expect(mockUserRepository.update).toHaveBeenCalledWith(userId, { isActive: true });
      expect(result.isActive).toBe(true);
    });

    it('debe lanzar UserNotFoundError si el usuario no existe', async () => {
      const userId = 'nonexistent';
      const mockCommand = { getUserId: () => userId };

      mockUserRepository.getById.mockResolvedValue(null);

      await expect(handler.handle(mockCommand)).rejects.toThrow(UserNotFoundError);
      await expect(handler.handle(mockCommand)).rejects.toThrow(
        `Usuario con ID ${userId} no encontrado`
      );

      expect(mockUserRepository.update).not.toHaveBeenCalled();
    });

    it('debe retornar todos los campos del usuario correctamente mapeados', async () => {
      const userId = 'user789';
      const mockCommand = { getUserId: () => userId };

      const currentUser = {
        id: userId,
        username: 'fulluser',
        email: 'full@example.com',
        name: 'Full',
        lastName: 'User',
        role: 'ADMIN',
        isActive: true,
        permissions: ['READ', 'WRITE'],
        createdDate: new Date('2025-01-01'),
        lastModifiedDate: new Date('2025-01-02')
      };

      const updatedUser = { ...currentUser, isActive: false };

      mockUserRepository.getById.mockResolvedValue(currentUser);
      mockUserRepository.update.mockResolvedValue(updatedUser);

      const result = await handler.handle(mockCommand);

      expect(result).toHaveProperty('id', userId);
      expect(result).toHaveProperty('username', 'fulluser');
      expect(result).toHaveProperty('email', 'full@example.com');
      expect(result).toHaveProperty('name', 'Full');
      expect(result).toHaveProperty('lastName', 'User');
      expect(result).toHaveProperty('role', 'ADMIN');
      expect(result).toHaveProperty('isActive', false);
      expect(result).toHaveProperty('permissions');
      expect(result).toHaveProperty('createdDate');
      expect(result).toHaveProperty('lastModifiedDate');
    });

    it('debe manejar errores del repositorio al obtener usuario', async () => {
      const userId = 'errorUser';
      const mockCommand = { getUserId: () => userId };

      mockUserRepository.getById.mockRejectedValue(new Error('Database connection error'));

      await expect(handler.handle(mockCommand)).rejects.toThrow('Database connection error');
    });

    it('debe manejar errores del repositorio al actualizar', async () => {
      const userId = 'updateErrorUser';
      const mockCommand = { getUserId: () => userId };

      const currentUser = {
        id: userId,
        username: 'erroruser',
        isActive: true
      };

      mockUserRepository.getById.mockResolvedValue(currentUser);
      mockUserRepository.update.mockRejectedValue(new Error('Update failed'));

      await expect(handler.handle(mockCommand)).rejects.toThrow('Update failed');
    });

    it('debe usar el nuevo estado calculado en la respuesta', async () => {
      const userId = 'user999';
      const mockCommand = { getUserId: () => userId };

      const currentUser = {
        id: userId,
        username: 'testuser',
        email: 'test@example.com',
        name: 'Test',
        lastName: 'User',
        role: 'USER',
        isActive: true,
        permissions: [],
        createdDate: new Date(),
        lastModifiedDate: new Date()
      };

      // Simulamos que el update retorna el usuario SIN el campo actualizado correctamente
      const updatedUser = { ...currentUser }; // isActive sigue siendo true

      mockUserRepository.getById.mockResolvedValue(currentUser);
      mockUserRepository.update.mockResolvedValue(updatedUser);

      const result = await handler.handle(mockCommand);

      // El handler debe usar newStatus (false) y no el isActive del updatedUser
      expect(result.isActive).toBe(false);
    });

    it('debe logear el proceso de toggle correctamente', async () => {
      const userId = 'logUser';
      const mockCommand = { getUserId: () => userId };

      const currentUser = {
        id: userId,
        username: 'loguser',
        email: 'log@example.com',
        name: 'Log',
        lastName: 'User',
        role: 'USER',
        isActive: true,
        permissions: [],
        createdDate: new Date(),
        lastModifiedDate: new Date()
      };

      const updatedUser = { ...currentUser, isActive: false };

      mockUserRepository.getById.mockResolvedValue(currentUser);
      mockUserRepository.update.mockResolvedValue(updatedUser);

      await handler.handle(mockCommand);

      expect(console.log).toHaveBeenCalledWith(
        expect.stringContaining('ToggleUserStatusHandler'),
        expect.anything()
      );
      expect(console.log).toHaveBeenCalledWith(
        expect.stringContaining('Usuario actual'),
        expect.anything()
      );
      expect(console.log).toHaveBeenCalledWith(
        expect.stringContaining('Cambiando estado'),
        expect.anything(),
        expect.anything(),
        expect.anything()
      );
      expect(console.log).toHaveBeenCalledWith(
        expect.stringContaining('Usuario actualizado'),
        expect.anything()
      );
    });
  });
});

