const ResetColorConfigHandler = require('../../../../../src/core/services/features/colorConfig/commands/resetColorConfig/resetColorConfigHandler');

jest.mock('../../../../../src/core/utils/logger');

describe('ResetColorConfigHandler', () => {
  let handler;
  let mockRepository;

  const defaultColors = {
    disponible: { background: 'bg-green-100', border: 'border-green-500', text: 'text-green-700', hex: '#22c55e' },
    ocupada: { background: 'bg-red-100', border: 'border-red-500', text: 'text-red-700', hex: '#ef4444' },
    reservada: { background: 'bg-yellow-100', border: 'border-yellow-500', text: 'text-yellow-700', hex: '#eab308' },
    entrada: { background: 'bg-blue-100', border: 'border-blue-500', text: 'text-blue-700', hex: '#3b82f6' },
    salida: { background: 'bg-purple-100', border: 'border-purple-500', text: 'text-purple-700', hex: '#a855f7' },
    entradaSalida: { background: 'bg-amber-100', border: 'border-amber-500', text: 'text-amber-700', hex: '#f59e0b' },
    inhabilitada: { background: 'bg-gray-200', border: 'border-gray-400', text: 'text-gray-600', hex: '#9ca3af' },
    vacia: { background: 'bg-white', border: 'border-gray-300', text: 'text-gray-500', hex: '#ffffff' }
  };

  beforeEach(() => {
    mockRepository = {
      getActive: jest.fn(),
      create: jest.fn(),
      upsertActive: jest.fn()
    };
    handler = new ResetColorConfigHandler(mockRepository);
    jest.clearAllMocks();
  });

  describe('handle', () => {
    it('should reset existing config to defaults', async () => {
      const existingConfig = {
        _id: 'config-123',
        colors: {
          disponible: { hex: '#custom' }
        }
      };

      mockRepository.getActive.mockResolvedValue(existingConfig);
      
      const resetConfig = {
        _id: 'config-123',
        colors: defaultColors
      };

      mockRepository.upsertActive.mockResolvedValue(resetConfig);

      const command = {
        userId: 'user-123'
      };

      const result = await handler.handle(command);

      expect(mockRepository.getActive).toHaveBeenCalledTimes(1);
      expect(mockRepository.upsertActive).toHaveBeenCalledTimes(1);
      expect(mockRepository.upsertActive).toHaveBeenCalledWith(
        expect.objectContaining({
          colors: defaultColors,
          lastModifiedBy: 'user-123'
        })
      );
      expect(result).toEqual(resetConfig);
    });

    it('should create new config with defaults if none exists', async () => {
      mockRepository.getActive.mockResolvedValue(null);
      
      const newConfig = {
        _id: 'new-config',
        name: 'default',
        colors: defaultColors
      };

      mockRepository.create.mockResolvedValue(newConfig);

      const command = {
        userId: 'user-123'
      };

      const result = await handler.handle(command);

      expect(mockRepository.getActive).toHaveBeenCalledTimes(1);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
      expect(mockRepository.create).toHaveBeenCalledWith({
        name: 'default',
        isActive: true,
        colors: defaultColors,
        createdBy: 'user-123'
      });
      expect(result).toEqual(newConfig);
    });

    it('should handle repository errors', async () => {
      mockRepository.getActive.mockRejectedValue(new Error('Database error'));

      const command = {
        userId: 'user-123'
      };

      await expect(handler.handle(command)).rejects.toThrow('Database error');
    });

    it('should reset all color properties correctly', async () => {
      const existingConfig = {
        _id: 'config-123',
        colors: {}
      };

      mockRepository.getActive.mockResolvedValue(existingConfig);
      
      const resetConfig = {
        _id: 'config-123',
        colors: defaultColors
      };

      mockRepository.upsertActive.mockResolvedValue(resetConfig);

      const command = {
        userId: 'user-123'
      };

      const result = await handler.handle(command);

      // Verificar que todos los colores tienen las propiedades correctas
      Object.keys(defaultColors).forEach(key => {
        expect(result.colors[key]).toHaveProperty('background');
        expect(result.colors[key]).toHaveProperty('border');
        expect(result.colors[key]).toHaveProperty('text');
        expect(result.colors[key]).toHaveProperty('hex');
      });
    });
  });
});
