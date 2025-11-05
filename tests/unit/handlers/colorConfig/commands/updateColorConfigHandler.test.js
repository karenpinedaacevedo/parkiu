const UpdateColorConfigHandler = require('../../../../../src/core/services/features/colorConfig/commands/updateColorConfig/updateColorConfigHandler');

jest.mock('../../../../../src/core/utils/logger');

describe('UpdateColorConfigHandler', () => {
  let handler;
  let mockRepository;

  beforeEach(() => {
    mockRepository = {
      getActive: jest.fn(),
      create: jest.fn(),
      upsertActive: jest.fn()
    };
    handler = new UpdateColorConfigHandler(mockRepository);
    jest.clearAllMocks();
  });

  describe('handle', () => {
    it('should update existing config', async () => {
      const existingConfig = {
        _id: 'config-123',
        colors: {
          disponible: { hex: '#22c55e' }
        }
      };

      mockRepository.getActive.mockResolvedValue(existingConfig);
      
      const updatedConfig = {
        _id: 'config-123',
        colors: {
          disponible: { hex: '#22c55e' },
          ocupada: { hex: '#ef4444' }
        }
      };

      mockRepository.upsertActive.mockResolvedValue(updatedConfig);

      const command = {
        colors: {
          ocupada: { hex: '#ef4444' }
        },
        userId: 'user-123',
        validate: jest.fn().mockReturnValue([])
      };

      const result = await handler.handle(command);

      expect(command.validate).toHaveBeenCalledTimes(1);
      expect(mockRepository.getActive).toHaveBeenCalledTimes(1);
      expect(mockRepository.upsertActive).toHaveBeenCalledTimes(1);
      expect(mockRepository.upsertActive).toHaveBeenCalledWith(
        expect.objectContaining({
          colors: {
            disponible: { hex: '#22c55e' },
            ocupada: { hex: '#ef4444' }
          },
          lastModifiedBy: 'user-123'
        })
      );
      expect(result).toEqual(updatedConfig);
    });

    it('should create new config if none exists', async () => {
      mockRepository.getActive.mockResolvedValue(null);
      
      const newConfig = {
        _id: 'new-config',
        name: 'default',
        colors: {
          disponible: { hex: '#22c55e' }
        }
      };

      mockRepository.create.mockResolvedValue(newConfig);

      const command = {
        colors: {
          disponible: { hex: '#22c55e' }
        },
        userId: 'user-123',
        validate: jest.fn().mockReturnValue([])
      };

      const result = await handler.handle(command);

      expect(command.validate).toHaveBeenCalledTimes(1);
      expect(mockRepository.getActive).toHaveBeenCalledTimes(1);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
      expect(mockRepository.create).toHaveBeenCalledWith({
        name: 'default',
        isActive: true,
        colors: command.colors,
        createdBy: 'user-123',
        lastModifiedBy: 'user-123'
      });
      expect(result).toEqual(newConfig);
    });

    it('should throw error on validation failure', async () => {
      const command = {
        colors: null,
        userId: 'user-123',
        validate: jest.fn().mockReturnValue(['colors es requerido'])
      };

      await expect(handler.handle(command)).rejects.toThrow('Errores de validación: colors es requerido');
      expect(command.validate).toHaveBeenCalledTimes(1);
      expect(mockRepository.getActive).not.toHaveBeenCalled();
    });

    it('should handle repository errors', async () => {
      mockRepository.getActive.mockRejectedValue(new Error('Database error'));

      const command = {
        colors: {},
        userId: 'user-123',
        validate: jest.fn().mockReturnValue([])
      };

      await expect(handler.handle(command)).rejects.toThrow('Database error');
    });
  });
});
