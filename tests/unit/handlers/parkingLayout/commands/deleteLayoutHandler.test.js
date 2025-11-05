const DeleteLayoutHandler = require('../../../../../src/core/services/features/parkingLayout/commands/deleteLayout/deleteLayoutHandler');
const DeleteLayoutCommand = require('../../../../../src/core/services/features/parkingLayout/commands/deleteLayout/deleteLayoutCommand');

jest.mock('../../../../../src/core/utils/logger');

describe('DeleteLayoutHandler', () => {
  let handler;
  let mockRepository;

  beforeEach(() => {
    mockRepository = {
      getById: jest.fn(),
      delete: jest.fn()
    };
    handler = new DeleteLayoutHandler(mockRepository);
    jest.clearAllMocks();
  });

  describe('handle', () => {
    it('should delete layout successfully', async () => {
      const layout = {
        _id: 'layout-123',
        name: 'Old Layout',
        isActive: false
      };

      mockRepository.getById.mockResolvedValue(layout);
      mockRepository.delete.mockResolvedValue(true);

      const command = new DeleteLayoutCommand({ layoutId: 'layout-123' });
      const result = await handler.handle(command);

      expect(mockRepository.getById).toHaveBeenCalledWith('layout-123');
      expect(mockRepository.delete).toHaveBeenCalledWith('layout-123');
      expect(result).toEqual({
        success: true,
        message: 'Distribución eliminada exitosamente'
      });
    });

    it('should throw error if layout not found', async () => {
      mockRepository.getById.mockResolvedValue(null);

      const command = new DeleteLayoutCommand({ layoutId: 'nonexistent' });

      await expect(handler.handle(command)).rejects.toThrow('Distribución no encontrada');
      expect(mockRepository.delete).not.toHaveBeenCalled();
    });

    it('should throw error if trying to delete active layout', async () => {
      const activeLayout = {
        _id: 'layout-123',
        name: 'Active Layout',
        isActive: true
      };

      mockRepository.getById.mockResolvedValue(activeLayout);

      const command = new DeleteLayoutCommand({ layoutId: 'layout-123' });

      await expect(handler.handle(command)).rejects.toThrow('No se puede eliminar la distribución activa');
      expect(mockRepository.delete).not.toHaveBeenCalled();
    });

    it('should throw error on validation failure', async () => {
      const command = new DeleteLayoutCommand({ layoutId: null });

      await expect(handler.handle(command)).rejects.toThrow('Errores de validación');
      expect(mockRepository.getById).not.toHaveBeenCalled();
    });

    it('should handle repository errors', async () => {
      const layout = {
        _id: 'layout-123',
        isActive: false
      };

      mockRepository.getById.mockResolvedValue(layout);
      mockRepository.delete.mockRejectedValue(new Error('Database error'));

      const command = new DeleteLayoutCommand({ layoutId: 'layout-123' });

      await expect(handler.handle(command)).rejects.toThrow('Database error');
    });
  });
});

