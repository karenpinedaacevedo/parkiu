const logger = require('../../../../../utils/logger');

class SeedDefaultRulesHandler {
  constructor(recommendationRuleRepository) {
    this.recommendationRuleRepository = recommendationRuleRepository;
  }

  async handle(command) {
    logger.info('🌱 [SeedDefaultRulesHandler] Precargando reglas por defecto');

    await this.recommendationRuleRepository.seedDefaultRules();

    logger.info('✅ Reglas por defecto precargadas exitosamente');
    return { success: true, message: 'Reglas por defecto precargadas exitosamente' };
  }
}

module.exports = SeedDefaultRulesHandler;

