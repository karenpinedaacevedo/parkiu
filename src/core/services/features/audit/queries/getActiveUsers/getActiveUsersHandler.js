const logger = require('../../../../../utils/logger');

class GetActiveUsersHandler {
  constructor(auditLogRepository) {
    this.auditLogRepository = auditLogRepository;
  }

  async handle(query) {
    logger.info('👥 [GetActiveUsersHandler] Obteniendo usuarios más activos', {
      limit: query.limit
    });

    // Validar query
    const validationErrors = query.validate();
    if (validationErrors.length > 0) {
      logger.error('❌ [GetActiveUsersHandler] Errores de validación:', validationErrors);
      throw new Error(`Errores de validación: ${validationErrors.join(', ')}`);
    }

    // Obtener usuarios activos del repository
    const users = await this.auditLogRepository.getMostActiveUsers(parseInt(query.limit));

    logger.info(`✅ [GetActiveUsersHandler] ${users.length} usuarios obtenidos`);

    return users;
  }
}

module.exports = GetActiveUsersHandler;

