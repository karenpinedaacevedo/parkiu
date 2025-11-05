const logger = require('../../core/utils/logger');

// Queries
const GetAuditLogsQuery = require('../../core/services/features/audit/queries/getAuditLogs/getAuditLogsQuery');
const GetAuditStatsQuery = require('../../core/services/features/audit/queries/getAuditStats/getAuditStatsQuery');
const GetActiveUsersQuery = require('../../core/services/features/audit/queries/getActiveUsers/getActiveUsersQuery');
const GetAuditLogByIdQuery = require('../../core/services/features/audit/queries/getAuditLogById/getAuditLogByIdQuery');

// Commands
const CleanupAuditLogsCommand = require('../../core/services/features/audit/commands/cleanupAuditLogs/cleanupAuditLogsCommand');
const ExportAuditLogsCommand = require('../../core/services/features/audit/commands/exportAuditLogs/exportAuditLogsCommand');

/**
 * AuditController - 100% CQRS
 * Solo coordina requests y llama a handlers
 */
class AuditController {
  constructor(
    getAuditLogsHandler,
    getAuditStatsHandler,
    getActiveUsersHandler,
    getAuditLogByIdHandler,
    cleanupAuditLogsHandler,
    exportAuditLogsHandler
  ) {
    this.getAuditLogsHandler = getAuditLogsHandler;
    this.getAuditStatsHandler = getAuditStatsHandler;
    this.getActiveUsersHandler = getActiveUsersHandler;
    this.getAuditLogByIdHandler = getAuditLogByIdHandler;
    this.cleanupAuditLogsHandler = cleanupAuditLogsHandler;
    this.exportAuditLogsHandler = exportAuditLogsHandler;
  }

  /**
   * GET /api/audit - Obtener registros de auditoría
   */
  async getLogs(req, res) {
    try {
      const query = new GetAuditLogsQuery(req.query);
      const result = await this.getAuditLogsHandler.handle(query);

      return res.status(200).json({
        success: true,
        data: result.logs,
        pagination: result.pagination
      });
    } catch (error) {
      logger.error('[AuditController] Error obteniendo logs:', error);
      return res.status(500).json({
        success: false,
        message: 'Error al obtener registros de auditoría',
        error: error.message
      });
    }
  }

  /**
   * GET /api/audit/stats - Obtener estadísticas
   */
  async getStats(req, res) {
    try {
      const query = new GetAuditStatsQuery(req.query);
      const stats = await this.getAuditStatsHandler.handle(query);

      return res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      logger.error('[AuditController] Error obteniendo estadísticas:', error);
      return res.status(500).json({
        success: false,
        message: 'Error al obtener estadísticas de auditoría',
        error: error.message
      });
    }
  }

  /**
   * GET /api/audit/active-users - Obtener usuarios más activos
   */
  async getMostActiveUsers(req, res) {
    try {
      const query = new GetActiveUsersQuery(req.query);
      const users = await this.getActiveUsersHandler.handle(query);

      return res.status(200).json({
        success: true,
        data: users
      });
    } catch (error) {
      logger.error('[AuditController] Error obteniendo usuarios activos:', error);
      return res.status(500).json({
        success: false,
        message: 'Error al obtener usuarios más activos',
        error: error.message
      });
    }
  }

  /**
   * GET /api/audit/:id - Obtener registro por ID
   */
  async getLogById(req, res) {
    try {
      const query = new GetAuditLogByIdQuery(req.params.id);
      const log = await this.getAuditLogByIdHandler.handle(query);

      return res.status(200).json({
        success: true,
        data: log
      });
    } catch (error) {
      logger.error('[AuditController] Error obteniendo log por ID:', error);
      
      if (error.message === 'Registro de auditoría no encontrado') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      return res.status(500).json({
        success: false,
        message: 'Error al obtener registro de auditoría',
        error: error.message
      });
    }
  }

  /**
   * DELETE /api/audit/cleanup - Limpiar registros antiguos
   */
  async cleanup(req, res) {
    try {
      const command = new CleanupAuditLogsCommand(req.query.days);
      const result = await this.cleanupAuditLogsHandler.handle(command);

      return res.status(200).json({
        success: true,
        message: result.message,
        deletedCount: result.deletedCount
      });
    } catch (error) {
      logger.error('[AuditController] Error limpiando registros:', error);
      return res.status(500).json({
        success: false,
        message: 'Error al limpiar registros de auditoría',
        error: error.message
      });
    }
  }

  /**
   * GET /api/audit/export - Exportar a CSV
   */
  async exportToCSV(req, res) {
    try {
      const command = new ExportAuditLogsCommand(req.query);
      const result = await this.exportAuditLogsHandler.handle(command);

      // Configurar headers para descarga
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename=${result.filename}`);

      return res.send(result.csv);
    } catch (error) {
      logger.error('[AuditController] Error exportando registros:', error);
      return res.status(500).json({
        success: false,
        message: 'Error al exportar registros de auditoría',
        error: error.message
      });
    }
  }
}

module.exports = AuditController;
