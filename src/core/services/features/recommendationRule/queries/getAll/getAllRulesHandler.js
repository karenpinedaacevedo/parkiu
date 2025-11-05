const logger = require('../../../../../utils/logger');

class GetAllRulesHandler {
  constructor(recommendationRuleRepository) {
    this.recommendationRuleRepository = recommendationRuleRepository;
  }

  async handle(query) {
    logger.info('📋 [GetAllRulesHandler] Obteniendo reglas con paginación');

    const filters = query.getFilters();
    const result = await this.recommendationRuleRepository.getAllPaginated(
      filters,
      query.page,
      query.limit
    );

    return {
      rules: result.rules,
      pagination: {
        page: query.page,
        limit: query.limit,
        total: result.total,
        totalPages: Math.ceil(result.total / query.limit)
      }
    };
  }
}

module.exports = GetAllRulesHandler;

