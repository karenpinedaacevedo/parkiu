const express = require('express');
const { authMiddleware } = require('../middlewares/auth/authMiddleware');
const requirePermission = require('../middlewares/auth/requirePermission');
const { PERMISSIONS } = require('../../config/permissions');
const AuditController = require('../controllers/auditController');

// Handlers
const GetAuditLogsHandler = require('../../core/services/features/audit/queries/getAuditLogs/getAuditLogsHandler');
const GetAuditStatsHandler = require('../../core/services/features/audit/queries/getAuditStats/getAuditStatsHandler');
const GetActiveUsersHandler = require('../../core/services/features/audit/queries/getActiveUsers/getActiveUsersHandler');
const GetAuditLogByIdHandler = require('../../core/services/features/audit/queries/getAuditLogById/getAuditLogByIdHandler');
const CleanupAuditLogsHandler = require('../../core/services/features/audit/commands/cleanupAuditLogs/cleanupAuditLogsHandler');
const ExportAuditLogsHandler = require('../../core/services/features/audit/commands/exportAuditLogs/exportAuditLogsHandler');

// Repository
const AuditLogRepository = require('../../infrastructure/repositories/auditLogRepository');

// Validations
const {
  validateGetAuditLogs,
  validateGetAuditStats,
  validateGetActiveUsers,
  validateGetAuditLogById,
  validateCleanupAuditLogs,
  validateExportAuditLogs
} = require('../middlewares/audit/auditValidation');

module.exports = ({ authService, tokenBlacklist }) => {
  const router = express.Router();
  
  // Crear repository
  const auditLogRepository = new AuditLogRepository();
  
  // Crear handlers
  const getAuditLogsHandler = new GetAuditLogsHandler(auditLogRepository);
  const getAuditStatsHandler = new GetAuditStatsHandler(auditLogRepository);
  const getActiveUsersHandler = new GetActiveUsersHandler(auditLogRepository);
  const getAuditLogByIdHandler = new GetAuditLogByIdHandler(auditLogRepository);
  const cleanupAuditLogsHandler = new CleanupAuditLogsHandler(auditLogRepository);
  const exportAuditLogsHandler = new ExportAuditLogsHandler(auditLogRepository);
  
  // Crear controller
  const auditController = new AuditController(
    getAuditLogsHandler,
    getAuditStatsHandler,
    getActiveUsersHandler,
    getAuditLogByIdHandler,
    cleanupAuditLogsHandler,
    exportAuditLogsHandler
  );

  // GET /api/audit - Obtener registros de auditoría con filtros
  router.get('/audit',
    authMiddleware(authService, tokenBlacklist),
    requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM),
    validateGetAuditLogs,
    (req, res) => auditController.getLogs(req, res)
  );

  // GET /api/audit/stats - Obtener estadísticas de auditoría
  router.get('/audit/stats',
    authMiddleware(authService, tokenBlacklist),
    requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM),
    validateGetAuditStats,
    (req, res) => auditController.getStats(req, res)
  );

  // GET /api/audit/active-users - Obtener usuarios más activos
  router.get('/audit/active-users',
    authMiddleware(authService, tokenBlacklist),
    requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM),
    validateGetActiveUsers,
    (req, res) => auditController.getMostActiveUsers(req, res)
  );

  // GET /api/audit/export - Exportar registros a CSV
  router.get('/audit/export',
    authMiddleware(authService, tokenBlacklist),
    requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM),
    validateExportAuditLogs,
    (req, res) => auditController.exportToCSV(req, res)
  );

  // GET /api/audit/:id - Obtener registro específico por ID
  router.get('/audit/:id',
    authMiddleware(authService, tokenBlacklist),
    requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM),
    validateGetAuditLogById,
    (req, res) => auditController.getLogById(req, res)
  );

  // DELETE /api/audit/cleanup - Limpiar registros antiguos
  router.delete('/audit/cleanup',
    authMiddleware(authService, tokenBlacklist),
    requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM),
    validateCleanupAuditLogs,
    (req, res) => auditController.cleanup(req, res)
  );

  return router;
};
