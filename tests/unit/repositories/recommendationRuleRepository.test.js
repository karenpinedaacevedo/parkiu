const RecommendationRuleRepository = require('../../../src/infrastructure/repositories/recommendationRuleRepository');
const RecommendationRule = require('../../../src/infrastructure/database/models/RecommendationRule');
const logger = require('../../../src/core/utils/logger');

jest.mock('../../../src/infrastructure/database/models/RecommendationRule');
jest.mock('../../../src/core/utils/logger');

describe('RecommendationRuleRepository', () => {
  let repository;

  beforeEach(() => {
    repository = new RecommendationRuleRepository();
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('debe crear una nueva regla', async () => {
      const ruleData = {
        name: 'Test Rule',
        category: 'optimizacion',
        conditions: { occupancyMin: 80 }
      };

      const mockRule = {
        ...ruleData,
        save: jest.fn().mockResolvedValue(true)
      };

      RecommendationRule.mockImplementation(() => mockRule);

      await repository.create(ruleData);

      expect(mockRule.save).toHaveBeenCalled();
    });

    it('debe manejar errores al crear', async () => {
      const mockRule = {
        save: jest.fn().mockRejectedValue(new Error('Save error'))
      };

      RecommendationRule.mockImplementation(() => mockRule);

      await expect(repository.create({})).rejects.toThrow('Save error');
    });
  });

  describe('getAll', () => {
    it('debe obtener todas las reglas sin filtros', async () => {
      const mockRules = [
        { name: 'Rule 1', priority: 10 },
        { name: 'Rule 2', priority: 5 }
      ];

      RecommendationRule.find.mockReturnValue({
        sort: jest.fn().mockReturnValue({
          lean: jest.fn().mockResolvedValue(mockRules)
        })
      });

      const result = await repository.getAll();

      expect(result).toEqual(mockRules);
      expect(RecommendationRule.find).toHaveBeenCalledWith({});
    });

    it('debe filtrar por isActive', async () => {
      const mockRules = [{ name: 'Active Rule', isActive: true }];

      RecommendationRule.find.mockReturnValue({
        sort: jest.fn().mockReturnValue({
          lean: jest.fn().mockResolvedValue(mockRules)
        })
      });

      const result = await repository.getAll({ isActive: true });

      expect(RecommendationRule.find).toHaveBeenCalledWith({ isActive: true });
    });

    it('debe filtrar por category', async () => {
      const mockRules = [{ name: 'Optimization Rule', category: 'optimizacion' }];

      RecommendationRule.find.mockReturnValue({
        sort: jest.fn().mockReturnValue({
          lean: jest.fn().mockResolvedValue(mockRules)
        })
      });

      await repository.getAll({ category: 'optimizacion' });

      expect(RecommendationRule.find).toHaveBeenCalledWith({ category: 'optimizacion' });
    });
  });

  describe('getAllPaginated', () => {
    it('debe obtener reglas paginadas', async () => {
      const mockRules = [{ name: 'Rule 1' }];
      const mockTotal = 10;

      RecommendationRule.find.mockReturnValue({
        sort: jest.fn().mockReturnValue({
          skip: jest.fn().mockReturnValue({
            limit: jest.fn().mockReturnValue({
              lean: jest.fn().mockResolvedValue(mockRules)
            })
          })
        })
      });

      RecommendationRule.countDocuments.mockResolvedValue(mockTotal);

      const result = await repository.getAllPaginated({}, 1, 10);

      expect(result).toEqual({
        rules: mockRules,
        total: mockTotal
      });
    });
  });

  describe('getById', () => {
    it('debe obtener regla por ID', async () => {
      const mockRule = { _id: '123', name: 'Test Rule' };

      RecommendationRule.findById.mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockRule)
      });

      const result = await repository.getById('123');

      expect(result).toEqual(mockRule);
    });
  });

  describe('update', () => {
    it('debe actualizar una regla y setear lastModifiedDate', async () => {
      const updates = { name: 'Updated Rule' };
      const mockUpdated = { _id: '123', name: 'Updated Rule' };

      RecommendationRule.findByIdAndUpdate.mockResolvedValue(mockUpdated);

      const result = await repository.update('123', updates);

      expect(result).toEqual(mockUpdated);
      expect(updates.lastModifiedDate).toBeInstanceOf(Date);
    });
  });

  describe('delete', () => {
    it('debe eliminar una regla', async () => {
      const mockDeleted = { _id: '123', name: 'Deleted Rule' };

      RecommendationRule.findByIdAndDelete.mockResolvedValue(mockDeleted);

      const result = await repository.delete('123');

      expect(result).toEqual(mockDeleted);
    });
  });

  describe('getActiveRules', () => {
    it('debe obtener reglas activas sin categoría', async () => {
      const mockRules = [{ name: 'Active Rule', isActive: true }];

      RecommendationRule.find.mockReturnValue({
        sort: jest.fn().mockResolvedValue(mockRules)
      });

      const result = await repository.getActiveRules();

      expect(RecommendationRule.find).toHaveBeenCalledWith({ isActive: true });
    });

    it('debe obtener reglas activas con categoría específica', async () => {
      const mockRules = [{ name: 'Active Rule', isActive: true, category: 'expansion' }];

      RecommendationRule.find.mockReturnValue({
        sort: jest.fn().mockResolvedValue(mockRules)
      });

      await repository.getActiveRules('expansion');

      expect(RecommendationRule.find).toHaveBeenCalledWith({ 
        isActive: true, 
        category: 'expansion' 
      });
    });
  });

  describe('evaluateRules', () => {
    it('debe evaluar reglas y retornar las que coinciden', async () => {
      const systemState = { occupancy: 85 };
      const mockRules = [
        {
          evaluate: jest.fn().mockReturnValue(true),
          generateMessage: jest.fn().mockReturnValue('Message 1'),
          category: 'expansion',
          priority: 10,
          name: 'Rule 1'
        },
        {
          evaluate: jest.fn().mockReturnValue(false),
          generateMessage: jest.fn(),
          category: 'optimizacion',
          priority: 5,
          name: 'Rule 2'
        }
      ];

      RecommendationRule.find.mockReturnValue({
        sort: jest.fn().mockResolvedValue(mockRules)
      });

      const result = await repository.evaluateRules(systemState);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        category: 'expansion',
        message: 'Message 1',
        priority: 10,
        ruleName: 'Rule 1'
      });
    });
  });

  describe('seedDefaultRules', () => {
    it('debe crear reglas por defecto si no existen', async () => {
      RecommendationRule.countDocuments.mockResolvedValue(0);
      RecommendationRule.insertMany.mockResolvedValue([]);

      await repository.seedDefaultRules();

      expect(RecommendationRule.insertMany).toHaveBeenCalled();
      expect(logger.info).toHaveBeenCalledWith(expect.stringContaining('reglas de recomendación creadas'));
    });

    it('debe saltar seed si ya existen reglas', async () => {
      RecommendationRule.countDocuments.mockResolvedValue(5);

      await repository.seedDefaultRules();

      expect(RecommendationRule.insertMany).not.toHaveBeenCalled();
      expect(logger.info).toHaveBeenCalledWith(expect.stringContaining('ya existen'));
    });
  });
});

