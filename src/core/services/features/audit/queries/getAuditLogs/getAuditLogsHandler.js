const logger = require('../../../../../utils/logger');

class GetAuditLogsHandler {
  constructor(auditLogRepository) {
    this.auditLogRepository = auditLogRepository;
  }

  async handle(query) {
    logger.info('📋 [GetAuditLogsHandler] Obteniendo registros de auditoría', {
      page: query.page,
      limit: query.limit,
      filters: {
        action: query.action,
        module: query.module,
        success: query.success
      }
    });

    // Validar query
    const validationErrors = query.validate();
    if (validationErrors.length > 0) {
      logger.error('❌ [GetAuditLogsHandler] Errores de validación:', validationErrors);
      throw new Error(`Errores de validación: ${validationErrors.join(', ')}`);
    }

    // Construir filtros
    const filters = {};
    if (query.userId) filters.userId = query.userId;
    if (query.userEmail) filters.userEmail = query.userEmail;
    if (query.action) filters.action = query.action;
    if (query.module) filters.module = query.module;
    if (query.success !== undefined) filters.success = query.success;
    if (query.startDate) filters.startDate = query.startDate;
    if (query.endDate) filters.endDate = query.endDate;
    if (query.search) filters.search = query.search;

    // Opciones de paginación y ordenamiento
    const options = {
      page: parseInt(query.page),
      limit: parseInt(query.limit),
      sortBy: query.sortBy,
      sortOrder: query.sortOrder
    };

    // Obtener registros del repository
    const result = await this.auditLogRepository.find(filters, options);

    logger.info(`✅ [GetAuditLogsHandler] ${result.logs.length} registros encontrados`);

    return result;
  }
}

module.exports = GetAuditLogsHandler;

