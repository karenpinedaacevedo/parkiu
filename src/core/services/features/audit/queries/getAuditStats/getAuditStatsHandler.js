const logger = require('../../../../../utils/logger');

class GetAuditStatsHandler {
  constructor(auditLogRepository) {
    this.auditLogRepository = auditLogRepository;
  }

  async handle(query) {
    logger.info('📊 [GetAuditStatsHandler] Obteniendo estadísticas de auditoría', {
      startDate: query.startDate,
      endDate: query.endDate
    });

    // Validar query
    const validationErrors = query.validate();
    if (validationErrors.length > 0) {
      logger.error('❌ [GetAuditStatsHandler] Errores de validación:', validationErrors);
      throw new Error(`Errores de validación: ${validationErrors.join(', ')}`);
    }

    // Obtener estadísticas del repository
    const stats = await this.auditLogRepository.getStats(query.startDate, query.endDate);

    logger.info('✅ [GetAuditStatsHandler] Estadísticas obtenidas');

    return stats;
  }
}

module.exports = GetAuditStatsHandler;

