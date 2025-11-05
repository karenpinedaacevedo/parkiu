const logger = require('../../../../../utils/logger');

class GetRuleByIdHandler {
  constructor(recommendationRuleRepository) {
    this.recommendationRuleRepository = recommendationRuleRepository;
  }

  async handle(query) {
    logger.info('📋 [GetRuleByIdHandler] Obteniendo regla por ID');

    const validationErrors = query.validate();
    if (validationErrors.length > 0) {
      throw new Error(`Errores de validación: ${validationErrors.join(', ')}`);
    }

    const rule = await this.recommendationRuleRepository.getById(query.ruleId);

    if (!rule) {
      throw new Error('Regla no encontrada');
    }

    return rule;
  }
}

module.exports = GetRuleByIdHandler;

