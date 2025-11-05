const DeleteRuleHandler = require('../../../../../src/core/services/features/recommendationRule/commands/delete/deleteRuleHandler');
const DeleteRuleCommand = require('../../../../../src/core/services/features/recommendationRule/commands/delete/deleteRuleCommand');

jest.mock('../../../../../src/core/utils/logger');

describe('DeleteRuleHandler', () => {
  let handler;
  let mockRepository;

  beforeEach(() => {
    mockRepository = {
      delete: jest.fn()
    };
    handler = new DeleteRuleHandler(mockRepository);
    jest.clearAllMocks();
  });

  describe('handle', () => {
    it('should delete rule successfully', async () => {
      const deletedRule = {
        _id: 'rule-123',
        name: 'Test Rule',
        category: 'ocupacion'
      };

      mockRepository.delete.mockResolvedValue(deletedRule);

      const command = new DeleteRuleCommand('rule-123');
      const result = await handler.handle(command);

      expect(mockRepository.delete).toHaveBeenCalledTimes(1);
      expect(mockRepository.delete).toHaveBeenCalledWith('rule-123');
      expect(result).toEqual({
        success: true,
        message: 'Regla eliminada exitosamente'
      });
    });

    it('should throw error if ruleId is missing', async () => {
      const command = new DeleteRuleCommand(null);

      await expect(handler.handle(command)).rejects.toThrow('Errores de validación: ruleId es requerido');
      expect(mockRepository.delete).not.toHaveBeenCalled();
    });

    it('should throw error if rule not found', async () => {
      mockRepository.delete.mockResolvedValue(null);

      const command = new DeleteRuleCommand('nonexistent');

      await expect(handler.handle(command)).rejects.toThrow('Regla no encontrada');
    });

    it('should handle repository errors', async () => {
      mockRepository.delete.mockRejectedValue(new Error('Database error'));

      const command = new DeleteRuleCommand('rule-123');

      await expect(handler.handle(command)).rejects.toThrow('Database error');
    });

    it('should return success response structure', async () => {
      const deletedRule = {
        _id: 'rule-456',
        name: 'Another Rule'
      };

      mockRepository.delete.mockResolvedValue(deletedRule);

      const command = new DeleteRuleCommand('rule-456');
      const result = await handler.handle(command);

      expect(result).toHaveProperty('success');
      expect(result).toHaveProperty('message');
      expect(result.success).toBe(true);
      expect(typeof result.message).toBe('string');
    });
  });
});

