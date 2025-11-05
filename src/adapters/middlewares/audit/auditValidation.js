const { query, param } = require('express-validator');
const { handleValidationErrors } = require('../validation');

/**
 * Validación para GET /api/audit
 */
exports.validateGetAuditLogs = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('La página debe ser un número mayor a 0'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage('El límite debe estar entre 1 y 1000'),
  
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'action', 'module', 'userName'])
    .withMessage('Campo de ordenamiento inválido'),
  
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('El orden debe ser asc o desc'),
  
  query('success')
    .optional()
    .isBoolean()
    .withMessage('success debe ser true o false'),
  
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('startDate debe ser una fecha válida'),
  
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('endDate debe ser una fecha válida'),
  
  handleValidationErrors
];

/**
 * Validación para GET /api/audit/stats
 */
exports.validateGetAuditStats = [
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('startDate debe ser una fecha válida'),
  
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('endDate debe ser una fecha válida'),
  
  handleValidationErrors
];

/**
 * Validación para GET /api/audit/active-users
 */
exports.validateGetActiveUsers = [
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('El límite debe estar entre 1 y 100'),
  
  handleValidationErrors
];

/**
 * Validación para GET /api/audit/:id
 */
exports.validateGetAuditLogById = [
  param('id')
    .isMongoId()
    .withMessage('El ID no es válido'),
  
  handleValidationErrors
];

/**
 * Validación para DELETE /api/audit/cleanup
 */
exports.validateCleanupAuditLogs = [
  query('days')
    .optional()
    .isInt({ min: 1, max: 365 })
    .withMessage('Los días deben estar entre 1 y 365'),
  
  handleValidationErrors
];

/**
 * Validación para GET /api/audit/export
 */
exports.validateExportAuditLogs = [
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('startDate debe ser una fecha válida'),
  
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('endDate debe ser una fecha válida'),
  
  handleValidationErrors
];

