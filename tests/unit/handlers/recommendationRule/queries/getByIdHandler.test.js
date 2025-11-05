const GetRuleByIdHandler = require('../../../../../src/core/services/features/recommendationRule/queries/getById/getByIdHandler');
const GetRuleByIdQuery = require('../../../../../src/core/services/features/recommendationRule/queries/getById/getByIdQuery');

jest.mock('../../../../../src/core/utils/logger');

describe('GetRuleByIdHandler', () => {
  let handler;
  let mockRepository;

  beforeEach(() => {
    mockRepository = {
      getById: jest.fn()
    };
    handler = new GetRuleByIdHandler(mockRepository);
    jest.clearAllMocks();
  });

  describe('handle', () => {
    it('should get rule by id', async () => {
      const rule = {
        _id: 'rule-123',
        name: 'Test Rule',
        category: 'ocupacion',
        isActive: true
      };

      mockRepository.getById.mockResolvedValue(rule);

      const query = new GetRuleByIdQuery({ ruleId: 'rule-123' });
      const result = await handler.handle(query);

      expect(mockRepository.getById).toHaveBeenCalledTimes(1);
      expect(mockRepository.getById).toHaveBeenCalledWith('rule-123');
      expect(result).toEqual(rule);
    });

    it('should throw error if rule not found', async () => {
      mockRepository.getById.mockResolvedValue(null);

      const query = new GetRuleByIdQuery({ ruleId: 'nonexistent' });

      await expect(handler.handle(query)).rejects.toThrow('Regla no encontrada');
      expect(mockRepository.getById).toHaveBeenCalledTimes(1);
    });

    it('should throw error on validation failure', async () => {
      const query = new GetRuleByIdQuery({ ruleId: null });

      await expect(handler.handle(query)).rejects.toThrow('Errores de validación: ruleId es requerido');
      expect(mockRepository.getById).not.toHaveBeenCalled();
    });

    it('should handle repository errors', async () => {
      mockRepository.getById.mockRejectedValue(new Error('Database error'));

      const query = new GetRuleByIdQuery({ ruleId: 'rule-123' });

      await expect(handler.handle(query)).rejects.toThrow('Database error');
    });

    it('should return complete rule object', async () => {
      const completeRule = {
        _id: 'rule-123',
        name: 'Test Rule',
        description: 'Test description',
        category: 'ocupacion',
        severity: 'alta',
        conditions: {
          minThreshold: 80,
          maxThreshold: 100,
          timeWindow: 60
        },
        actions: ['send_alert', 'notify_admin'],
        isActive: true,
        priority: 1,
        createdAt: new Date('2025-01-01'),
        updatedAt: new Date('2025-01-02')
      };

      mockRepository.getById.mockResolvedValue(completeRule);

      const query = new GetRuleByIdQuery({ ruleId: 'rule-123' });
      const result = await handler.handle(query);

      expect(result).toEqual(completeRule);
      expect(result).toHaveProperty('name');
      expect(result).toHaveProperty('conditions');
      expect(result).toHaveProperty('actions');
    });
  });
});

