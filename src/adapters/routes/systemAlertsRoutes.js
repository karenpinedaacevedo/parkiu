const express = require('express');
const { authMiddleware } = require('../middlewares/auth/authMiddleware');
const requirePermission = require('../middlewares/auth/requirePermission');
const { PERMISSIONS } = require('../../config/permissions');
const SystemAlertsController = require('../controllers/systemAlertsController');
const SystemAlertRepository = require('../../infrastructure/repositories/systemAlertRepository');
const AlertConfigurationRepository = require('../../infrastructure/repositories/alertConfigurationRepository');

const GetSystemAlertsHandler = require('../../core/services/features/systemAlerts/queries/getSystemAlerts/getSystemAlertsHandler');
const CreateSystemAlertHandler = require('../../core/services/features/systemAlerts/commands/createSystemAlert/createSystemAlertHandler');
const SeedDefaultAlertsHandler = require('../../core/services/features/systemAlerts/commands/seedDefaultAlerts/seedDefaultAlertsHandler');
const GetAlertConfigurationHandler = require('../../core/services/features/systemAlerts/queries/getAlertConfiguration/getAlertConfigurationHandler');
const UpdateAlertConfigurationHandler = require('../../core/services/features/systemAlerts/commands/updateAlertConfiguration/updateAlertConfigurationHandler');
const DeleteSystemAlertHandler = require('../../core/services/features/systemAlerts/commands/deleteSystemAlert/deleteSystemAlertHandler');
const UpdateSystemAlertHandler = require('../../core/services/features/systemAlerts/commands/updateSystemAlert/updateSystemAlertHandler');

module.exports = ({ authService, tokenBlacklist, autoAlertService }) => {
    const router = express.Router();

    const systemAlertRepository = new SystemAlertRepository();
    const alertConfigurationRepository = new AlertConfigurationRepository();
    
    const getSystemAlertsHandler = new GetSystemAlertsHandler(systemAlertRepository);
    const createSystemAlertHandler = new CreateSystemAlertHandler(systemAlertRepository);
    const seedDefaultAlertsHandler = new SeedDefaultAlertsHandler(systemAlertRepository);
    const getAlertConfigurationHandler = new GetAlertConfigurationHandler(alertConfigurationRepository);
    const updateAlertConfigurationHandler = new UpdateAlertConfigurationHandler(alertConfigurationRepository, autoAlertService);
    const deleteSystemAlertHandler = new DeleteSystemAlertHandler(systemAlertRepository);
    const updateSystemAlertHandler = new UpdateSystemAlertHandler(systemAlertRepository);
    
    const systemAlertsController = new SystemAlertsController(
        getSystemAlertsHandler,
        createSystemAlertHandler,
        seedDefaultAlertsHandler,
        getAlertConfigurationHandler,
        updateAlertConfigurationHandler,
        deleteSystemAlertHandler,
        updateSystemAlertHandler
    );

    // Debug middleware
    router.use((req, res, next) => {
        if (req.method === 'PUT' || req.method === 'DELETE') {
            console.log('🔍 [DEBUG] Request:', {
                method: req.method,
                path: req.path,
                url: req.url,
                baseUrl: req.baseUrl,
                originalUrl: req.originalUrl,
                params: req.params
            });
        }
        next();
    });

    // GET /api/system-alerts - Obtener alertas activas del sistema
    router.get('/', 
        authMiddleware(authService, tokenBlacklist), 
        requirePermission(PERMISSIONS.CAN_VIEW_DASHBOARD), 
        (req, res) => systemAlertsController.getSystemAlerts(req, res)
    );

    // POST /api/system-alerts - Crear nueva alerta del sistema (solo admins)
    router.post('/', 
        authMiddleware(authService, tokenBlacklist), 
        requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM), 
        (req, res) => systemAlertsController.createSystemAlert(req, res)
    );

    // POST /api/system-alerts/seed - Precargar alertas por defecto (solo admins)
    router.post('/seed', 
        authMiddleware(authService, tokenBlacklist), 
        requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM), 
        (req, res) => systemAlertsController.seedDefaultAlerts(req, res)
    );

    // GET /api/system-alerts/config - Obtener configuración de monitoreo
    router.get('/config',
        authMiddleware(authService, tokenBlacklist),
        requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM),
        (req, res) => systemAlertsController.getConfiguration(req, res)
    );

    // PUT /api/system-alerts/config - Actualizar configuración de monitoreo
    router.put('/config',
        authMiddleware(authService, tokenBlacklist),
        requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM),
        (req, res) => systemAlertsController.updateConfiguration(req, res)
    );

    // PUT /api/system-alerts/:id - Actualizar una alerta del sistema (solo admins)
    router.put('/:id',
        (req, res, next) => {
            console.log('🎯 [ROUTE HIT] PUT /:id', { id: req.params.id, body: req.body });
            next();
        },
        authMiddleware(authService, tokenBlacklist),
        requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM),
        (req, res) => systemAlertsController.update(req, res)
    );

    // DELETE /api/system-alerts/:id - Eliminar una alerta del sistema (solo admins)
    router.delete('/:id',
        (req, res, next) => {
            console.log('🎯 [ROUTE HIT] DELETE /:id', { id: req.params.id });
            next();
        },
        authMiddleware(authService, tokenBlacklist),
        requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM),
        (req, res) => systemAlertsController.delete(req, res)
    );

    return router;
};

