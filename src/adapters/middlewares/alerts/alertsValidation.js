/**
 * Validation Middlewares para AlertsController
 * 
 * Validaciones de entrada para endpoints de alertas, predicciones y configuración.
 */

const { query, param, body, validationResult } = require('express-validator');

/**
 * Validación para GET /api/alerts
 */
const validateGetAlerts = [
    query('tipo')
        .optional()
        .isString()
        .withMessage('tipo debe ser un string'),
    
    query('prioridad')
        .optional()
        .isString()
        .isIn(['baja', 'media', 'alta', 'crítica'])
        .withMessage('prioridad inválida. Debe ser: baja, media, alta o crítica'),
    
    query('estado')
        .optional()
        .isString()
        .isIn(['activa', 'resuelta', 'ignorada'])
        .withMessage('estado inválido. Debe ser: activa, resuelta o ignorada'),
    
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
 * Validación para PUT /api/alerts/:id/resolve
 */
const validateResolveAlert = [
    param('id')
        .isString()
        .withMessage('El ID debe ser un string')
        .notEmpty()
        .withMessage('El ID no puede estar vacío'),
    
    body('resolucion')
        .optional()
        .isString()
        .withMessage('resolucion debe ser un string')
        .isLength({ min: 10, max: 500 })
        .withMessage('resolucion debe tener entre 10 y 500 caracteres'),
    
    body('resueltoBy')
        .optional()
        .isString()
        .withMessage('resueltoBy debe ser un string'),
    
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
 * Validación para GET /api/alerts/predictions
 */
const validateGetPredictions = [
    query('tipo')
        .optional()
        .isString()
        .isIn(['ocupacion', 'demanda', 'mantenimiento'])
        .withMessage('tipo inválido. Debe ser: ocupacion, demanda o mantenimiento'),
    
    query('horizonte')
        .optional()
        .isInt({ min: 1, max: 168 })
        .withMessage('horizonte debe ser un número entre 1 y 168 (horas)'),
    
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
 * Validación para GET /api/alerts/recommendations
 */
const validateGetRecommendations = [
    query('tipo')
        .optional()
        .isString()
        .isIn(['optimizacion', 'mantenimiento', 'expansion', 'horarios'])
        .withMessage('tipo inválido. Debe ser: optimizacion, mantenimiento, expansion u horarios'),
    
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
 * Validación para PUT /api/alerts/configuration
 */
const validateUpdateConfiguration = [
    body('umbralOcupacionAlta')
        .optional()
        .isFloat({ min: 0, max: 100 })
        .withMessage('umbralOcupacionAlta debe ser un número entre 0 y 100'),
    
    body('umbralOcupacionBaja')
        .optional()
        .isFloat({ min: 0, max: 100 })
        .withMessage('umbralOcupacionBaja debe ser un número entre 0 y 100'),
    
    body('tiempoInactividadAlerta')
        .optional()
        .isInt({ min: 1 })
        .withMessage('tiempoInactividadAlerta debe ser un número mayor a 0 (minutos)'),
    
    body('alertasHabilitadas')
        .optional()
        .isBoolean()
        .withMessage('alertasHabilitadas debe ser un booleano'),
    
    body('notificacionesEmail')
        .optional()
        .isBoolean()
        .withMessage('notificacionesEmail debe ser un booleano'),
    
    body('emailsDestinatarios')
        .optional()
        .isArray()
        .withMessage('emailsDestinatarios debe ser un array'),
    
    body('emailsDestinatarios.*')
        .optional()
        .isEmail()
        .withMessage('Todos los emails deben ser válidos'),
    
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
    validateGetAlerts,
    validateResolveAlert,
    validateGetPredictions,
    validateGetRecommendations,
    validateUpdateConfiguration
};

