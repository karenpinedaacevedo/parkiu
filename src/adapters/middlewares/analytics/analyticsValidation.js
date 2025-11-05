/**
 * Validation Middlewares para AnalyticsController
 * 
 * Validaciones de entrada para endpoints de análisis y métricas.
 */

const { query, param, body, validationResult } = require('express-validator');

/**
 * Validación para GET /api/analytics/occupancy/hourly
 */
const validateGetOccupancyByHour = [
    query('fecha')
        .optional()
        .isISO8601()
        .withMessage('La fecha debe estar en formato ISO8601 (YYYY-MM-DD)'),
    
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                success: false,
                errors: errors.array() 
            });
        }
        next();
    }
];

/**
 * Validación para GET /api/analytics/occupancy/daily
 */
const validateGetOccupancyByDay = [
    query('fechaInicio')
        .optional()
        .isISO8601()
        .withMessage('fechaInicio debe estar en formato ISO8601'),
    
    query('fechaFin')
        .optional()
        .isISO8601()
        .withMessage('fechaFin debe estar en formato ISO8601'),
    
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                success: false,
                errors: errors.array() 
            });
        }
        next();
    }
];

/**
 * Validación para GET /api/analytics/advanced
 */
const validateGetAdvancedAnalysis = [
    query('fechaInicio')
        .optional()
        .isISO8601()
        .withMessage('fechaInicio debe estar en formato ISO8601'),
    
    query('fechaFin')
        .optional()
        .isISO8601()
        .withMessage('fechaFin debe estar en formato ISO8601'),
    
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                success: false,
                errors: errors.array() 
            });
        }
        next();
    }
];

/**
 * Validación para GET /api/analytics/users/behavior
 */
const validateGetUserBehavior = [
    query('fechaInicio')
        .optional()
        .isISO8601()
        .withMessage('fechaInicio debe estar en formato ISO8601'),
    
    query('fechaFin')
        .optional()
        .isISO8601()
        .withMessage('fechaFin debe estar en formato ISO8601'),
    
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                success: false,
                errors: errors.array() 
            });
        }
        next();
    }
];

/**
 * Validación para GET /api/analytics/comparison
 */
const validateGetPeriodComparison = [
    query('periodo1Inicio')
        .isISO8601()
        .withMessage('periodo1Inicio es requerido y debe estar en formato ISO8601'),
    
    query('periodo1Fin')
        .isISO8601()
        .withMessage('periodo1Fin es requerido y debe estar en formato ISO8601'),
    
    query('periodo2Inicio')
        .isISO8601()
        .withMessage('periodo2Inicio es requerido y debe estar en formato ISO8601'),
    
    query('periodo2Fin')
        .isISO8601()
        .withMessage('periodo2Fin es requerido y debe estar en formato ISO8601'),
    
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                success: false,
                errors: errors.array() 
            });
        }
        next();
    }
];

/**
 * Validación para GET /api/analytics/reservations
 */
const validateGetReservationReports = [
    query('fechaInicio')
        .optional()
        .isISO8601()
        .withMessage('fechaInicio debe estar en formato ISO8601'),
    
    query('fechaFin')
        .optional()
        .isISO8601()
        .withMessage('fechaFin debe estar en formato ISO8601'),
    
    query('estado')
        .optional()
        .isString()
        .withMessage('estado debe ser un string'),
    
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                success: false,
                errors: errors.array() 
            });
        }
        next();
    }
];

/**
 * Validación para POST /api/analytics/export
 */
const validateExportData = [
    body('tipo')
        .isString()
        .withMessage('tipo es requerido y debe ser un string')
        .isIn(['usuarios', 'reservas', 'celdas', 'kpis', 'ocupacion'])
        .withMessage('tipo inválido. Debe ser uno de: usuarios, reservas, celdas, kpis, ocupacion'),
    
    body('formato')
        .isString()
        .withMessage('formato es requerido y debe ser un string')
        .isIn(['csv', 'excel', 'pdf'])
        .withMessage('formato inválido. Debe ser uno de: csv, excel, pdf'),
    
    body('fechaInicio')
        .optional()
        .isISO8601()
        .withMessage('fechaInicio debe estar en formato ISO8601'),
    
    body('fechaFin')
        .optional()
        .isISO8601()
        .withMessage('fechaFin debe estar en formato ISO8601'),
    
    body('filtros')
        .optional()
        .isObject()
        .withMessage('filtros debe ser un objeto'),
    
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                success: false,
                errors: errors.array() 
            });
        }
        next();
    }
];

/**
 * Validación para GET /api/analytics/export/:id
 */
const validateDownloadExport = [
    param('id')
        .isString()
        .withMessage('El ID debe ser un string')
        .notEmpty()
        .withMessage('El ID no puede estar vacío'),
    
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                success: false,
                errors: errors.array() 
            });
        }
        next();
    }
];

module.exports = {
    validateGetOccupancyByHour,
    validateGetOccupancyByDay,
    validateGetAdvancedAnalysis,
    validateGetUserBehavior,
    validateGetPeriodComparison,
    validateGetReservationReports,
    validateExportData,
    validateDownloadExport
};

