const logger = require('../../../../../utils/logger');

class ExportAuditLogsHandler {
  constructor(auditLogRepository) {
    this.auditLogRepository = auditLogRepository;
  }

  async handle(command) {
    logger.info('📤 [ExportAuditLogsHandler] Exportando registros de auditoría a CSV');

    // Validar command
    const validationErrors = command.validate();
    if (validationErrors.length > 0) {
      logger.error('❌ [ExportAuditLogsHandler] Errores de validación:', validationErrors);
      throw new Error(`Errores de validación: ${validationErrors.join(', ')}`);
    }

    // Construir filtros
    const filters = {};
    if (command.userId) filters.userId = command.userId;
    if (command.userEmail) filters.userEmail = command.userEmail;
    if (command.action) filters.action = command.action;
    if (command.module) filters.module = command.module;
    if (command.success !== undefined) filters.success = command.success;
    if (command.startDate) filters.startDate = command.startDate;
    if (command.endDate) filters.endDate = command.endDate;
    if (command.search) filters.search = command.search;

    // Obtener todos los registros sin límite (máximo 10,000)
    const result = await this.auditLogRepository.find(filters, { limit: 10000 });

    // Generar CSV
    const csv = this._generateCSV(result.logs);

    logger.info(`✅ [ExportAuditLogsHandler] ${result.logs.length} registros exportados`);

    return {
      csv,
      filename: `auditoria_${Date.now()}.csv`,
      count: result.logs.length
    };
  }

  _generateCSV(logs) {
    // Headers
    const headers = [
      'Fecha',
      'Usuario',
      'Email',
      'Acción',
      'Módulo',
      'Descripción',
      'ID Recurso',
      'IP',
      'Éxito'
    ];

    // Rows
    const rows = logs.map(log => [
      new Date(log.createdAt).toLocaleString('es-ES'),
      log.userName || 'Sistema',
      log.userEmail || '-',
      log.action,
      log.module,
      log.description,
      log.resourceId || '-',
      log.ip || '-',
      log.success ? 'Sí' : 'No'
    ]);

    // Combinar
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    return csvContent;
  }
}

module.exports = ExportAuditLogsHandler;

