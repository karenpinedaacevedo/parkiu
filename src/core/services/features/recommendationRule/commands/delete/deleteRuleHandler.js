const logger = require('../../../../../utils/logger');

class DeleteRuleHandler {
  constructor(recommendationRuleRepository) {
    this.recommendationRuleRepository = recommendationRuleRepository;
  }

  async handle(command) {
    logger.info('🗑️  [DeleteRuleHandler] Eliminando regla de recomendación');

    const validationErrors = command.validate();
    if (validationErrors.length > 0) {
      throw new Error(`Errores de validación: ${validationErrors.join(', ')}`);
    }

    const rule = await this.recommendationRuleRepository.delete(command.ruleId);

    if (!rule) {
      throw new Error('Regla no encontrada');
    }

    logger.info(`✅ Regla eliminada: ${rule.name}`);
    return { success: true, message: 'Regla eliminada exitosamente' };
  }
}

module.exports = DeleteRuleHandler;

