const GetAllRulesHandler = require('../../../../../src/core/services/features/recommendationRule/queries/getAll/getAllRulesHandler');
const GetAllRulesQuery = require('../../../../../src/core/services/features/recommendationRule/queries/getAll/getAllRulesQuery');

jest.mock('../../../../../src/core/utils/logger');

describe('GetAllRulesHandler', () => {
  let handler;
  let mockRepository;

  beforeEach(() => {
    mockRepository = {
      getAllPaginated: jest.fn()
    };
    handler = new GetAllRulesHandler(mockRepository);
    jest.clearAllMocks();
  });

  describe('handle', () => {
    it('should get all rules with pagination', async () => {
      const rules = [
        { _id: 'rule-1', name: 'Rule 1', isActive: true },
        { _id: 'rule-2', name: 'Rule 2', isActive: true }
      ];

      mockRepository.getAllPaginated.mockResolvedValue({
        rules,
        total: 2
      });

      const query = new GetAllRulesQuery({ page: 1, limit: 10 });
      const result = await handler.handle(query);

      expect(mockRepository.getAllPaginated).toHaveBeenCalledTimes(1);
      expect(mockRepository.getAllPaginated).toHaveBeenCalledWith({}, 1, 10);
      expect(result).toEqual({
        rules,
        pagination: {
          page: 1,
          limit: 10,
          total: 2,
          totalPages: 1
        }
      });
    });

    it('should apply isActive filter', async () => {
      const rules = [
        { _id: 'rule-1', name: 'Rule 1', isActive: true }
      ];

      mockRepository.getAllPaginated.mockResolvedValue({
        rules,
        total: 1
      });

      const query = new GetAllRulesQuery({ isActive: 'true', page: 1, limit: 10 });
      const result = await handler.handle(query);

      expect(mockRepository.getAllPaginated).toHaveBeenCalledWith(
        { isActive: true },
        1,
        10
      );
      expect(result.rules).toEqual(rules);
    });

    it('should apply category filter', async () => {
      const rules = [
        { _id: 'rule-1', name: 'Rule 1', category: 'ocupacion' }
      ];

      mockRepository.getAllPaginated.mockResolvedValue({
        rules,
        total: 1
      });

      const query = new GetAllRulesQuery({ category: 'ocupacion', page: 1, limit: 10 });
      const result = await handler.handle(query);

      expect(mockRepository.getAllPaginated).toHaveBeenCalledWith(
        { category: 'ocupacion' },
        1,
        10
      );
      expect(result.rules).toEqual(rules);
    });

    it('should calculate total pages correctly', async () => {
      mockRepository.getAllPaginated.mockResolvedValue({
        rules: [],
        total: 25
      });

      const query = new GetAllRulesQuery({ page: 1, limit: 10 });
      const result = await handler.handle(query);

      expect(result.pagination.totalPages).toBe(3); // Math.ceil(25/10)
    });

    it('should handle multiple filters', async () => {
      const rules = [
        { _id: 'rule-1', name: 'Rule 1', isActive: true, category: 'ocupacion' }
      ];

      mockRepository.getAllPaginated.mockResolvedValue({
        rules,
        total: 1
      });

      const query = new GetAllRulesQuery({
        isActive: 'true',
        category: 'ocupacion',
        page: 1,
        limit: 10
      });

      const result = await handler.handle(query);

      expect(mockRepository.getAllPaginated).toHaveBeenCalledWith(
        {
          isActive: true,
          category: 'ocupacion'
        },
        1,
        10
      );
    });

    it('should handle repository errors', async () => {
      mockRepository.getAllPaginated.mockRejectedValue(new Error('Database error'));

      const query = new GetAllRulesQuery({ page: 1, limit: 10 });

      await expect(handler.handle(query)).rejects.toThrow('Database error');
    });
  });
});

