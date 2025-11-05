const UpdateRuleHandler = require('../../../../../src/core/services/features/recommendationRule/commands/update/updateRuleHandler');
const UpdateRuleCommand = require('../../../../../src/core/services/features/recommendationRule/commands/update/updateRuleCommand');

jest.mock('../../../../../src/core/utils/logger');

describe('UpdateRuleHandler', () => {
  let handler;
  let mockRepository;

  beforeEach(() => {
    mockRepository = {
      update: jest.fn()
    };
    handler = new UpdateRuleHandler(mockRepository);
    jest.clearAllMocks();
  });

  describe('handle', () => {
    it('should update rule successfully', async () => {
      const updateData = {
        name: 'Updated Rule',
        description: 'Updated description'
      };

      const updatedRule = {
        _id: 'rule-123',
        ...updateData,
        lastModifiedBy: 'user-123',
        updatedAt: new Date()
      };

      mockRepository.update.mockResolvedValue(updatedRule);

      const command = new UpdateRuleCommand('rule-123', updateData, 'user-123');
      const result = await handler.handle(command);

      expect(mockRepository.update).toHaveBeenCalledTimes(1);
      expect(mockRepository.update).toHaveBeenCalledWith(
        'rule-123',
        expect.objectContaining({
          name: 'Updated Rule',
          lastModifiedBy: 'user-123'
        })
      );
      expect(result).toEqual(updatedRule);
    });

    it('should throw error if ruleId is missing', async () => {
      const command = new UpdateRuleCommand(null, { name: 'Test' }, 'user-123');

      await expect(handler.handle(command)).rejects.toThrow('Errores de validación: ruleId es requerido');
      expect(mockRepository.update).not.toHaveBeenCalled();
    });

    it('should throw error if rule not found', async () => {
      mockRepository.update.mockResolvedValue(null);

      const command = new UpdateRuleCommand('nonexistent', { name: 'Test' }, 'user-123');

      await expect(handler.handle(command)).rejects.toThrow('Regla no encontrada');
    });

    it('should include lastModifiedBy field', async () => {
      const updateData = {
        name: 'Updated Rule'
      };

      const updatedRule = {
        _id: 'rule-123',
        ...updateData,
        lastModifiedBy: 'user-456'
      };

      mockRepository.update.mockResolvedValue(updatedRule);

      const command = new UpdateRuleCommand('rule-123', updateData, 'user-456');
      await handler.handle(command);

      expect(mockRepository.update).toHaveBeenCalledWith(
        'rule-123',
        expect.objectContaining({
          lastModifiedBy: 'user-456'
        })
      );
    });

    it('should handle repository errors', async () => {
      mockRepository.update.mockRejectedValue(new Error('Database error'));

      const command = new UpdateRuleCommand('rule-123', { name: 'Test' }, 'user-123');

      await expect(handler.handle(command)).rejects.toThrow('Database error');
    });

    it('should update partial data', async () => {
      const partialUpdate = {
        isActive: false
      };

      const updatedRule = {
        _id: 'rule-123',
        name: 'Existing Name',
        category: 'ocupacion',
        isActive: false,
        lastModifiedBy: 'user-123'
      };

      mockRepository.update.mockResolvedValue(updatedRule);

      const command = new UpdateRuleCommand('rule-123', partialUpdate, 'user-123');
      const result = await handler.handle(command);

      expect(result.isActive).toBe(false);
      expect(result.name).toBe('Existing Name'); // Sin cambios
    });

    it('should update complex fields', async () => {
      const complexUpdate = {
        conditions: {
          minThreshold: 60,
          maxThreshold: 90
        },
        actions: ['alert', 'email', 'log'],
        severity: 'critica'
      };

      const updatedRule = {
        _id: 'rule-123',
        ...complexUpdate,
        lastModifiedBy: 'user-123'
      };

      mockRepository.update.mockResolvedValue(updatedRule);

      const command = new UpdateRuleCommand('rule-123', complexUpdate, 'user-123');
      const result = await handler.handle(command);

      expect(result).toHaveProperty('conditions');
      expect(result.conditions.minThreshold).toBe(60);
      expect(result).toHaveProperty('actions');
      expect(result.actions).toHaveLength(3);
    });
  });
});

