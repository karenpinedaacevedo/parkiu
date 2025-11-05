const GetActiveColorConfigHandler = require('../../../../../src/core/services/features/colorConfig/queries/getActiveColorConfig/getActiveColorConfigHandler');
const ColorConfigurationRepository = require('../../../../../src/infrastructure/repositories/colorConfigurationRepository');

jest.mock('../../../../../src/infrastructure/repositories/colorConfigurationRepository');
jest.mock('../../../../../src/core/utils/logger');

describe('GetActiveColorConfigHandler', () => {
  let handler;
  let mockRepository;

  beforeEach(() => {
    mockRepository = {
      getActive: jest.fn(),
      create: jest.fn()
    };
    handler = new GetActiveColorConfigHandler(mockRepository);
    jest.clearAllMocks();
  });

  describe('handle', () => {
    it('should return active config when it exists', async () => {
      const mockConfig = {
        _id: 'config-123',
        name: 'default',
        isActive: true,
        colors: {
          disponible: { background: 'bg-green-100', hex: '#22c55e' },
          ocupada: { background: 'bg-red-100', hex: '#ef4444' }
        }
      };

      mockRepository.getActive.mockResolvedValue(mockConfig);

      const result = await handler.handle({});

      expect(mockRepository.getActive).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockConfig);
    });

    it('should create default config when none exists', async () => {
      mockRepository.getActive.mockResolvedValue(null);
      
      const defaultConfig = {
        _id: 'new-config',
        name: 'default',
        isActive: true,
        colors: {}
      };

      mockRepository.create.mockResolvedValue(defaultConfig);

      const result = await handler.handle({});

      expect(mockRepository.getActive).toHaveBeenCalledTimes(1);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
      expect(mockRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'default',
          isActive: true
        })
      );
      expect(result).toEqual(defaultConfig);
    });

    it('should handle repository errors', async () => {
      mockRepository.getActive.mockRejectedValue(new Error('Database error'));

      await expect(handler.handle({})).rejects.toThrow('Database error');
    });
  });
});

