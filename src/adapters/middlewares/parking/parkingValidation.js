/**
 * Validation Middlewares para ParkingController
 * 
 * Validaciones de entrada para todos los endpoints relacionados con parking.
 */

const { query, param, body, validationResult } = require('express-validator');

/**
 * Validación para GET /api/parking (estado completo)
 */
const validateGetParkingStatus = [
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
 * Validación para GET /api/parking/cells/:id
 */
const validateGetCellById = [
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

/**
 * Validación para PUT /api/parking/cells/:id/status
 */
const validateUpdateCellStatus = [
    param('id')
        .isString()
        .withMessage('El ID debe ser un string')
        .notEmpty()
        .withMessage('El ID no puede estar vacío'),
    
    body('state')
        .isString()
        .withMessage('El estado debe ser un string')
        .isIn(['libre', 'ocupado', 'reservado', 'deshabilitado'])
        .withMessage('Estado inválido. Debe ser uno de: libre, ocupado, reservado, deshabilitado'),
    
    body('reservationDetails')
        .optional()
        .isObject()
        .withMessage('reservationDetails debe ser un objeto'),
    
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
 * Validación para POST /api/parking/cells/bulk-status
 */
const validateBulkUpdateStatus = [
    body('updates')
        .isArray()
        .withMessage('updates debe ser un array')
        .notEmpty()
        .withMessage('updates no puede estar vacío'),
    
    body('updates.*.idStatic')
        .isString()
        .withMessage('Cada update debe tener un idStatic válido')
        .notEmpty()
        .withMessage('idStatic no puede estar vacío'),
    
    body('updates.*.state')
        .isString()
        .withMessage('Cada update debe tener un state válido')
        .isIn(['libre', 'ocupado', 'reservado', 'deshabilitado'])
        .withMessage('Estado inválido'),
    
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
    validateGetParkingStatus,
    validateGetCellById,
    validateUpdateCellStatus,
    validateBulkUpdateStatus
};

