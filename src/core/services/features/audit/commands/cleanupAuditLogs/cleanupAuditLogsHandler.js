const logger = require('../../../../../utils/logger');

class CleanupAuditLogsHandler {
  constructor(auditLogRepository) {
    this.auditLogRepository = auditLogRepository;
  }

  async handle(command) {
    logger.info('🗑️  [CleanupAuditLogsHandler] Limpiando registros de auditoría', {
      days: command.days
    });

    // Validar command
    const validationErrors = command.validate();
    if (validationErrors.length > 0) {
      logger.error('❌ [CleanupAuditLogsHandler] Errores de validación:', validationErrors);
      throw new Error(`Errores de validación: ${validationErrors.join(', ')}`);
    }

    // Eliminar registros antiguos
    const deletedCount = await this.auditLogRepository.deleteOlderThan(parseInt(command.days));

    logger.info(`✅ [CleanupAuditLogsHandler] ${deletedCount} registros eliminados`);

    return {
      deletedCount,
      message: `${deletedCount} registros eliminados exitosamente`
    };
  }
}

module.exports = CleanupAuditLogsHandler;

