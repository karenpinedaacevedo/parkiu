const SaveLayoutHandler = require('../../../../../src/core/services/features/parkingLayout/commands/saveLayout/saveLayoutHandler');
const SaveLayoutCommand = require('../../../../../src/core/services/features/parkingLayout/commands/saveLayout/saveLayoutCommand');

jest.mock('../../../../../src/core/utils/logger');

describe('SaveLayoutHandler', () => {
  let handler;
  let mockLayoutRepository;
  let mockCellRepository;

  beforeEach(() => {
    mockLayoutRepository = {
      deactivateAll: jest.fn(),
      create: jest.fn()
    };
    mockCellRepository = {};
    handler = new SaveLayoutHandler(mockLayoutRepository, mockCellRepository);
    
    // Mock syncParkingCells para simplificar tests
    handler.syncParkingCells = jest.fn().mockResolvedValue(undefined);
    
    jest.clearAllMocks();
  });

  describe('handle', () => {
    it('should save layout successfully', async () => {
      const grid = [
        { type: 'parking', cellNumber: 1 },
        { type: 'parking', cellNumber: 2 }
      ];

      const savedLayout = {
        _id: 'layout-123',
        name: 'Test Layout',
        rows: 10,
        cols: 8,
        grid,
        isActive: true
      };

      mockLayoutRepository.deactivateAll.mockResolvedValue(true);
      mockLayoutRepository.create.mockResolvedValue(savedLayout);

      const command = new SaveLayoutCommand({
        name: 'Test Layout',
        rows: 10,
        cols: 8,
        grid,
        userId: 'user-123'
      });

      const result = await handler.handle(command);

      expect(mockLayoutRepository.deactivateAll).toHaveBeenCalledWith('user-123');
      expect(mockLayoutRepository.create).toHaveBeenCalledWith({
        name: 'Test Layout',
        rows: 10,
        cols: 8,
        grid,
        isActive: true,
        createdBy: 'user-123',
        lastModifiedBy: 'user-123'
      });
      expect(handler.syncParkingCells).toHaveBeenCalledWith(grid, 'user-123');
      expect(result).toEqual(savedLayout);
    });

    it('should use default name if not provided', async () => {
      mockLayoutRepository.deactivateAll.mockResolvedValue(true);
      mockLayoutRepository.create.mockResolvedValue({ _id: 'layout-123' });

      const command = new SaveLayoutCommand({
        rows: 5,
        cols: 5,
        grid: [],
        userId: 'user-123'
      });

      await handler.handle(command);

      expect(mockLayoutRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Distribución Principal'
        })
      );
    });

    it('should throw error on validation failure', async () => {
      const command = new SaveLayoutCommand({
        rows: 0, // Invalid
        cols: 5,
        grid: [],
        userId: 'user-123'
      });

      await expect(handler.handle(command)).rejects.toThrow('Errores de validación');
      expect(mockLayoutRepository.deactivateAll).not.toHaveBeenCalled();
    });

    it('should validate rows range', async () => {
      const command1 = new SaveLayoutCommand({
        rows: 0,
        cols: 5,
        grid: [],
        userId: 'user-123'
      });

      await expect(handler.handle(command1)).rejects.toThrow('rows debe estar entre 1 y 30');

      const command2 = new SaveLayoutCommand({
        rows: 31,
        cols: 5,
        grid: [],
        userId: 'user-123'
      });

      await expect(handler.handle(command2)).rejects.toThrow('rows debe estar entre 1 y 30');
    });

    it('should validate cols range', async () => {
      const command1 = new SaveLayoutCommand({
        rows: 5,
        cols: 0,
        grid: [],
        userId: 'user-123'
      });

      await expect(handler.handle(command1)).rejects.toThrow('cols debe estar entre 1 y 30');

      const command2 = new SaveLayoutCommand({
        rows: 5,
        cols: 31,
        grid: [],
        userId: 'user-123'
      });

      await expect(handler.handle(command2)).rejects.toThrow('cols debe estar entre 1 y 30');
    });

    it('should validate grid is array', async () => {
      const command = new SaveLayoutCommand({
        rows: 5,
        cols: 5,
        grid: 'not-an-array',
        userId: 'user-123'
      });

      await expect(handler.handle(command)).rejects.toThrow('grid debe ser un array');
    });

    it('should handle repository errors', async () => {
      mockLayoutRepository.deactivateAll.mockRejectedValue(new Error('Database error'));

      const command = new SaveLayoutCommand({
        rows: 5,
        cols: 5,
        grid: [],
        userId: 'user-123'
      });

      await expect(handler.handle(command)).rejects.toThrow('Database error');
    });

    it('should deactivate all layouts before creating new one', async () => {
      mockLayoutRepository.deactivateAll.mockResolvedValue(true);
      mockLayoutRepository.create.mockResolvedValue({ _id: 'layout-123' });

      const command = new SaveLayoutCommand({
        rows: 5,
        cols: 5,
        grid: [],
        userId: 'user-123'
      });

      await handler.handle(command);

      // Verificar orden de llamadas
      expect(mockLayoutRepository.deactivateAll).toHaveBeenCalledBefore(mockLayoutRepository.create);
    });
  });
});

// Helper para verificar orden de llamadas
expect.extend({
  toHaveBeenCalledBefore(received, expected) {
    const receivedOrder = received.mock.invocationCallOrder[0];
    const expectedOrder = expected.mock.invocationCallOrder[0];
    
    const pass = receivedOrder < expectedOrder;
    
    return {
      pass,
      message: () => pass
        ? `Expected ${received.getMockName()} not to have been called before ${expected.getMockName()}`
        : `Expected ${received.getMockName()} to have been called before ${expected.getMockName()}`
    };
  }
});

