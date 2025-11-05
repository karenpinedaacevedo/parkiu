const CreateRuleHandler = require('../../../../../src/core/services/features/recommendationRule/commands/create/createRuleHandler');
const CreateRuleCommand = require('../../../../../src/core/services/features/recommendationRule/commands/create/createRuleCommand');

jest.mock('../../../../../src/core/utils/logger');

describe('CreateRuleHandler', () => {
  let handler;
  let mockRepository;

  beforeEach(() => {
    mockRepository = {
      create: jest.fn()
    };
    handler = new CreateRuleHandler(mockRepository);
    jest.clearAllMocks();
  });

  describe('handle', () => {
    it('should create rule successfully', async () => {
      const ruleData = {
        name: 'Test Rule',
        category: 'ocupacion',
        description: 'Test description',
        severity: 'alta'
      };

      const createdRule = {
        _id: 'rule-123',
        ...ruleData,
        createdBy: 'user-123',
        isActive: true,
        createdAt: new Date()
      };

      mockRepository.create.mockResolvedValue(createdRule);

      const command = new CreateRuleCommand(ruleData, 'user-123');
      const result = await handler.handle(command);

      expect(mockRepository.create).toHaveBeenCalledTimes(1);
      expect(mockRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Test Rule',
          category: 'ocupacion',
          createdBy: 'user-123'
        })
      );
      expect(result).toEqual(createdRule);
    });

    it('should throw error if name is missing', async () => {
      const command = new CreateRuleCommand({ category: 'ocupacion' }, 'user-123');

      await expect(handler.handle(command)).rejects.toThrow('Errores de validación: name es requerido');
      expect(mockRepository.create).not.toHaveBeenCalled();
    });

    it('should throw error if category is missing', async () => {
      const command = new CreateRuleCommand({ name: 'Test' }, 'user-123');

      await expect(handler.handle(command)).rejects.toThrow('Errores de validación: category es requerida');
      expect(mockRepository.create).not.toHaveBeenCalled();
    });

    it('should throw error if both name and category are missing', async () => {
      const command = new CreateRuleCommand({}, 'user-123');

      await expect(handler.handle(command)).rejects.toThrow(
        'Errores de validación: name es requerido, category es requerida'
      );
      expect(mockRepository.create).not.toHaveBeenCalled();
    });

    it('should include userId in createdBy field', async () => {
      const ruleData = {
        name: 'Test Rule',
        category: 'ocupacion'
      };

      const createdRule = {
        _id: 'rule-123',
        ...ruleData,
        createdBy: 'user-456'
      };

      mockRepository.create.mockResolvedValue(createdRule);

      const command = new CreateRuleCommand(ruleData, 'user-456');
      await handler.handle(command);

      expect(mockRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          createdBy: 'user-456'
        })
      );
    });

    it('should handle repository errors', async () => {
      mockRepository.create.mockRejectedValue(new Error('Database error'));

      const command = new CreateRuleCommand(
        { name: 'Test', category: 'ocupacion' },
        'user-123'
      );

      await expect(handler.handle(command)).rejects.toThrow('Database error');
    });

    it('should create rule with complete data', async () => {
      const completeRuleData = {
        name: 'Complete Rule',
        category: 'ocupacion',
        description: 'Complete description',
        severity: 'media',
        conditions: {
          minThreshold: 50,
          maxThreshold: 80
        },
        actions: ['notify', 'log'],
        priority: 5,
        isActive: true
      };

      const createdRule = {
        _id: 'rule-complete',
        ...completeRuleData,
        createdBy: 'user-123',
        createdAt: new Date()
      };

      mockRepository.create.mockResolvedValue(createdRule);

      const command = new CreateRuleCommand(completeRuleData, 'user-123');
      const result = await handler.handle(command);

      expect(result).toEqual(createdRule);
      expect(result).toHaveProperty('conditions');
      expect(result).toHaveProperty('actions');
      expect(result).toHaveProperty('priority');
    });
  });
});

