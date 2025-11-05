const logger = require('../../../../../utils/logger');

class GetAuditLogByIdHandler {
  constructor(auditLogRepository) {
    this.auditLogRepository = auditLogRepository;
  }

  async handle(query) {
    logger.info('📋 [GetAuditLogByIdHandler] Obteniendo registro de auditoría', {
      id: query.id
    });

    // Validar query
    const validationErrors = query.validate();
    if (validationErrors.length > 0) {
      logger.error('❌ [GetAuditLogByIdHandler] Errores de validación:', validationErrors);
      throw new Error(`Errores de validación: ${validationErrors.join(', ')}`);
    }

    // Obtener registro del repository
    const log = await this.auditLogRepository.findById(query.id);

    if (!log) {
      logger.warn(`⚠️ [GetAuditLogByIdHandler] Registro ${query.id} no encontrado`);
      throw new Error('Registro de auditoría no encontrado');
    }

    logger.info('✅ [GetAuditLogByIdHandler] Registro encontrado');

    return log;
  }
}

module.exports = GetAuditLogByIdHandler;

