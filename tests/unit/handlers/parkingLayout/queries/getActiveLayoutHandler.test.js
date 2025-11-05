const GetActiveLayoutHandler = require('../../../../../src/core/services/features/parkingLayout/queries/getActiveLayout/getActiveLayoutHandler');

jest.mock('../../../../../src/core/utils/logger');

describe('GetActiveLayoutHandler', () => {
  let handler;
  let mockRepository;

  beforeEach(() => {
    mockRepository = {
      getActive: jest.fn()
    };
    handler = new GetActiveLayoutHandler(mockRepository);
    jest.clearAllMocks();
  });

  describe('handle', () => {
    it('should get active layout successfully', async () => {
      const activeLayout = {
        _id: 'layout-123',
        name: 'Main Layout',
        rows: 10,
        cols: 8,
        grid: [],
        isActive: true
      };

      mockRepository.getActive.mockResolvedValue(activeLayout);

      const result = await handler.handle({});

      expect(mockRepository.getActive).toHaveBeenCalledTimes(1);
      expect(result).toEqual(activeLayout);
    });

    it('should throw error if no active layout found', async () => {
      mockRepository.getActive.mockResolvedValue(null);

      await expect(handler.handle({})).rejects.toThrow('No se encontró una distribución activa');
    });

    it('should handle repository errors', async () => {
      mockRepository.getActive.mockRejectedValue(new Error('Database error'));

      await expect(handler.handle({})).rejects.toThrow('Database error');
    });
  });
});

