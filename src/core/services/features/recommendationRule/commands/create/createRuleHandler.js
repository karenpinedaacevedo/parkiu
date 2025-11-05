const logger = require('../../../../../utils/logger');

class CreateRuleHandler {
  constructor(recommendationRuleRepository) {
    this.recommendationRuleRepository = recommendationRuleRepository;
  }

  async handle(command) {
    logger.info('✏️ [CreateRuleHandler] Creando regla de recomendación');

    const validationErrors = command.validate();
    if (validationErrors.length > 0) {
      throw new Error(`Errores de validación: ${validationErrors.join(', ')}`);
    }

    const rule = await this.recommendationRuleRepository.create(command.data);

    logger.info(`✅ Regla creada: ${rule.name}`);
    return rule;
  }
}

module.exports = CreateRuleHandler;

