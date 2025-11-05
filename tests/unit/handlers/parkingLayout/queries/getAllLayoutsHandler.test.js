const GetAllLayoutsHandler = require('../../../../../src/core/services/features/parkingLayout/queries/getAllLayouts/getAllLayoutsHandler');
const GetAllLayoutsQuery = require('../../../../../src/core/services/features/parkingLayout/queries/getAllLayouts/getAllLayoutsQuery');

jest.mock('../../../../../src/core/utils/logger');

describe('GetAllLayoutsHandler', () => {
  let handler;
  let mockRepository;

  beforeEach(() => {
    mockRepository = {
      getAll: jest.fn()
    };
    handler = new GetAllLayoutsHandler(mockRepository);
    jest.clearAllMocks();
  });

  describe('handle', () => {
    it('should get all layouts successfully', async () => {
      const layouts = [
        { _id: 'layout-1', name: 'Layout 1', isActive: true },
        { _id: 'layout-2', name: 'Layout 2', isActive: false }
      ];

      mockRepository.getAll.mockResolvedValue(layouts);

      const query = new GetAllLayoutsQuery();
      const result = await handler.handle(query);

      expect(mockRepository.getAll).toHaveBeenCalledTimes(1);
      expect(mockRepository.getAll).toHaveBeenCalledWith(10); // default limit
      expect(result).toEqual(layouts);
    });

    it('should use custom limit', async () => {
      mockRepository.getAll.mockResolvedValue([]);

      const query = new GetAllLayoutsQuery({ limit: 5 });
      await handler.handle(query);

      expect(mockRepository.getAll).toHaveBeenCalledWith(5);
    });

    it('should return empty array if no layouts', async () => {
      mockRepository.getAll.mockResolvedValue([]);

      const query = new GetAllLayoutsQuery();
      const result = await handler.handle(query);

      expect(result).toEqual([]);
    });

    it('should handle repository errors', async () => {
      mockRepository.getAll.mockRejectedValue(new Error('Database error'));

      const query = new GetAllLayoutsQuery();

      await expect(handler.handle(query)).rejects.toThrow('Database error');
    });
  });
});

