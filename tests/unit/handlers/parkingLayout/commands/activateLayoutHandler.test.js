const ActivateLayoutHandler = require('../../../../../src/core/services/features/parkingLayout/commands/activateLayout/activateLayoutHandler');
const ActivateLayoutCommand = require('../../../../../src/core/services/features/parkingLayout/commands/activateLayout/activateLayoutCommand');

jest.mock('../../../../../src/core/utils/logger');

describe('ActivateLayoutHandler', () => {
  let handler;
  let mockLayoutRepository;
  let mockCellRepository;

  beforeEach(() => {
    mockLayoutRepository = {
      getById: jest.fn(),
      deactivateAll: jest.fn(),
      activate: jest.fn()
    };
    mockCellRepository = {};
    handler = new ActivateLayoutHandler(mockLayoutRepository, mockCellRepository);
    
    // Mock syncParkingCells
    handler.syncParkingCells = jest.fn().mockResolvedValue(undefined);
    
    jest.clearAllMocks();
  });

  describe('handle', () => {
    it('should activate layout successfully', async () => {
      const layout = {
        _id: 'layout-123',
        name: 'Test Layout',
        grid: [],
        isActive: false
      };

      const activatedLayout = {
        ...layout,
        isActive: true
      };

      mockLayoutRepository.getById.mockResolvedValue(layout);
      mockLayoutRepository.deactivateAll.mockResolvedValue(true);
      mockLayoutRepository.activate.mockResolvedValue(activatedLayout);

      const command = new ActivateLayoutCommand({
        layoutId: 'layout-123',
        userId: 'user-123'
      });

      const result = await handler.handle(command);

      expect(mockLayoutRepository.getById).toHaveBeenCalledWith('layout-123');
      expect(mockLayoutRepository.deactivateAll).toHaveBeenCalledWith('user-123');
      expect(mockLayoutRepository.activate).toHaveBeenCalledWith('layout-123', 'user-123');
      expect(handler.syncParkingCells).toHaveBeenCalledWith([], 'user-123');
      expect(result).toEqual(activatedLayout);
    });

    it('should throw error if layout not found', async () => {
      mockLayoutRepository.getById.mockResolvedValue(null);

      const command = new ActivateLayoutCommand({
        layoutId: 'nonexistent',
        userId: 'user-123'
      });

      await expect(handler.handle(command)).rejects.toThrow('Distribución no encontrada');
      expect(mockLayoutRepository.deactivateAll).not.toHaveBeenCalled();
    });

    it('should throw error if activation fails', async () => {
      const layout = { _id: 'layout-123', grid: [] };

      mockLayoutRepository.getById.mockResolvedValue(layout);
      mockLayoutRepository.deactivateAll.mockResolvedValue(true);
      mockLayoutRepository.activate.mockResolvedValue(null);

      const command = new ActivateLayoutCommand({
        layoutId: 'layout-123',
        userId: 'user-123'
      });

      await expect(handler.handle(command)).rejects.toThrow('Error al activar la distribución');
    });

    it('should throw error on validation failure', async () => {
      const command = new ActivateLayoutCommand({
        layoutId: null,
        userId: 'user-123'
      });

      await expect(handler.handle(command)).rejects.toThrow('Errores de validación');
      expect(mockLayoutRepository.getById).not.toHaveBeenCalled();
    });
  });
});

