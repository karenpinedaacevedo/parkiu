/**
 * Alerts Routes
 * 
 * Rutas para alertas, predicciones, recomendaciones y configuración.
 * Migrado desde reportRoutes para mejor segregación de responsabilidades.
 * 
 * Endpoints:
 * - GET  /api/alerts → Obtener alertas del sistema
 * - PUT  /api/alerts/:id/resolve → Resolver una alerta
 * - GET  /api/alerts/predictions → Predicciones de ocupación
 * - GET  /api/alerts/recommendations → Recomendaciones del sistema
 * - GET  /api/alerts/configuration → Obtener configuración
 * - PUT  /api/alerts/configuration → Actualizar configuración
 */

const express = require('express');
const { authMiddleware } = require('../middlewares/auth/authMiddleware');
const requirePermission = require('../middlewares/auth/requirePermission');
const { PERMISSIONS } = require('../../config/permissions');
const { deprecationMiddleware } = require('../middlewares/deprecation');
const {
    validateGetAlerts,
    validateResolveAlert,
    validateGetPredictions,
    validateGetRecommendations,
    validateUpdateConfiguration
} = require('../middlewares/alerts/alertsValidation');

const AlertsController = require('../controllers/alertsController');

// Importar handlers del reportController
// (reutilizaremos los existentes por ahora)
const reportController = require('../controllers/reportController');

module.exports = ({ authService, tokenBlacklist }) => {
    const router = express.Router();

    // Middleware de autenticación
    const authenticate = authMiddleware(authService, tokenBlacklist);

    // Crear controller de alerts (reutilizando handlers de reportController por ahora)
    const alertsController = new AlertsController(
        reportController.getAlertsHandler,
        reportController.markAlertAsResolvedHandler,
        reportController.getPredictionsHandler,
        reportController.getRecommendationsHandler,
        reportController.getReportConfigurationHandler,
        reportController.updateReportConfigurationHandler
    );

    // ============================================
    // ENDPOINTS PRINCIPALES (NUEVA ESTRUCTURA)
    // ============================================

    /**
     * GET /api/alerts
     * Obtiene todas las alertas del sistema
     * Reemplaza a: GET /api/reports/alertas
     */
    router.get(
        '/alerts',
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_REPORTS),
        (req, res) => alertsController.getAlerts(req, res)
    );

    /**
     * PUT /api/alerts/:id/resolve
     * Marca una alerta como resuelta
     * Reemplaza a: PUT /api/reports/alertas/:id/resolver
     */
    router.put(
        '/alerts/:id/resolve',
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_REPORTS),
        validateResolveAlert,
        (req, res) => alertsController.resolveAlert(req, res)
    );

    /**
     * GET /api/alerts/predictions
     * Obtiene predicciones de ocupación y demanda
     * Reemplaza a: GET /api/reports/predicciones
     */
    router.get(
        '/alerts/predictions',
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_ANALYTICS),
        (req, res) => alertsController.getPredictions(req, res)
    );

    /**
     * GET /api/alerts/recommendations
     * Obtiene recomendaciones para optimización del sistema
     * Reemplaza a: GET /api/reports/recomendaciones
     */
    router.get(
        '/alerts/recommendations',
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_RECOMMENDATIONS),
        (req, res) => alertsController.getRecommendations(req, res)
    );

    /**
     * GET /api/alerts/configuration
     * Obtiene la configuración de alertas y reportes
     * Reemplaza a: GET /api/reports/configuracion
     */
    router.get(
        '/alerts/configuration',
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_REPORTS),
        (req, res) => alertsController.getConfiguration(req, res)
    );

    /**
     * PUT /api/alerts/configuration
     * Actualiza la configuración de alertas y reportes
     * Reemplaza a: PUT /api/reports/configuracion
     */
    router.put(
        '/alerts/configuration',
        authenticate,
        requirePermission(PERMISSIONS.CAN_CONFIGURE_REPORTS),
        validateUpdateConfiguration,
        (req, res) => alertsController.updateConfiguration(req, res)
    );

    // ============================================
    // ENDPOINTS LEGACY (con deprecation)
    // ============================================

    /**
     * GET /api/reports/alertas
     * ⚠️ DEPRECATED: Usar GET /api/alerts en su lugar
     */
    router.get(
        '/reports/alertas',
        deprecationMiddleware('GET /api/alerts', '3.0.0'),
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_REPORTS),
        (req, res) => alertsController.getAlertas(req, res)
    );

    /**
     * PUT /api/reports/alertas/:id/resolver
     * ⚠️ DEPRECATED: Usar PUT /api/alerts/:id/resolve en su lugar
     */
    router.put(
        '/reports/alertas/:id/resolver',
        deprecationMiddleware('PUT /api/alerts/:id/resolve', '3.0.0'),
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_REPORTS),
        (req, res) => alertsController.marcarAlertaComoResuelta(req, res)
    );

    /**
     * GET /api/reports/predicciones
     * ⚠️ DEPRECATED: Usar GET /api/alerts/predictions en su lugar
     */
    router.get(
        '/reports/predicciones',
        deprecationMiddleware('GET /api/alerts/predictions', '3.0.0'),
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_ANALYTICS),
        (req, res) => alertsController.getPredicciones(req, res)
    );

    /**
     * GET /api/reports/recomendaciones
     * ⚠️ DEPRECATED: Usar GET /api/alerts/recommendations en su lugar
     */
    router.get(
        '/reports/recomendaciones',
        deprecationMiddleware('GET /api/alerts/recommendations', '3.0.0'),
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_RECOMMENDATIONS),
        (req, res) => alertsController.getRecomendaciones(req, res)
    );

    /**
     * GET /api/reports/configuracion
     * ⚠️ DEPRECATED: Usar GET /api/alerts/configuration en su lugar
     */
    router.get(
        '/reports/configuracion',
        deprecationMiddleware('GET /api/alerts/configuration', '3.0.0'),
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_REPORTS),
        (req, res) => alertsController.getConfiguracionReportes(req, res)
    );

    /**
     * PUT /api/reports/configuracion
     * ⚠️ DEPRECATED: Usar PUT /api/alerts/configuration en su lugar
     */
    router.put(
        '/reports/configuracion',
        deprecationMiddleware('PUT /api/alerts/configuration', '3.0.0'),
        authenticate,
        requirePermission(PERMISSIONS.CAN_CONFIGURE_REPORTS),
        (req, res) => alertsController.actualizarConfiguracionReportes(req, res)
    );

    return router;
};

