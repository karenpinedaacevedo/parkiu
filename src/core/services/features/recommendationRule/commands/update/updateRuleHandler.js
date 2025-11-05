const logger = require('../../../../../utils/logger');

class UpdateRuleHandler {
  constructor(recommendationRuleRepository) {
    this.recommendationRuleRepository = recommendationRuleRepository;
  }

  async handle(command) {
    logger.info('📝 [UpdateRuleHandler] Actualizando regla de recomendación');

    const validationErrors = command.validate();
    if (validationErrors.length > 0) {
      throw new Error(`Errores de validación: ${validationErrors.join(', ')}`);
    }

    const rule = await this.recommendationRuleRepository.update(command.ruleId, command.data);

    if (!rule) {
      throw new Error('Regla no encontrada');
    }

    logger.info(`✅ Regla actualizada: ${rule.name}`);
    return rule;
  }
}

module.exports = UpdateRuleHandler;

