const express = require('express');
const reportController = require('../controllers/reportController');
const { authMiddleware } = require('../middlewares/auth/authMiddleware');
const requirePermission = require('../middlewares/auth/requirePermission');
const { PERMISSIONS } = require('../../config/permissions');

module.exports = ({ authService, tokenBlacklist }) => {
    const router = express.Router();
    
    // Middleware de autenticación para todas las rutas
    router.use(authMiddleware(authService, tokenBlacklist));

    // Rutas de KPIs y Dashboard
    router.get('/available-date-range', requirePermission(PERMISSIONS.CAN_VIEW_REPORTS), (req, res) => reportController.getAvailableDateRange(req, res));
    router.get('/kpis', requirePermission(PERMISSIONS.CAN_VIEW_REPORTS), (req, res) => reportController.getKPIs(req, res));
    router.get('/ocupacion/hora', requirePermission(PERMISSIONS.CAN_VIEW_REPORTS), (req, res) => reportController.getOcupacionPorHora(req, res));
    router.get('/ocupacion/dia', requirePermission(PERMISSIONS.CAN_VIEW_REPORTS), (req, res) => reportController.getOcupacionPorDia(req, res));

    // Rutas de Análisis Avanzado
    router.get('/analisis-avanzado', requirePermission(PERMISSIONS.CAN_VIEW_ANALYTICS), (req, res) => reportController.getAnalisisAvanzado(req, res));
    router.get('/predicciones', requirePermission(PERMISSIONS.CAN_VIEW_ANALYTICS), (req, res) => reportController.getPredicciones(req, res));
    router.get('/recomendaciones', requirePermission(PERMISSIONS.CAN_VIEW_RECOMMENDATIONS), (req, res) => reportController.getRecomendaciones(req, res));

    // Rutas de Análisis de Comportamiento (refactorizado)
    router.get('/usuarios/comportamiento', requirePermission(PERMISSIONS.CAN_VIEW_REPORTS), (req, res) => reportController.getComportamientoUsuarios(req, res));

    // Rutas de Reportes de Reservas
    router.get('/reservas', requirePermission(PERMISSIONS.CAN_VIEW_REPORTS), (req, res) => reportController.getReportesReservas(req, res));
    router.get('/reservas/eficiencia', requirePermission(PERMISSIONS.CAN_VIEW_REPORTS), (req, res) => reportController.getEficienciaReservas(req, res));

    // Rutas de Exportación
    router.post('/exportar', requirePermission(PERMISSIONS.CAN_EXPORT_REPORTS), (req, res) => reportController.exportarDatos(req, res));
    router.get('/descargar/:id', requirePermission(PERMISSIONS.CAN_EXPORT_REPORTS), (req, res) => reportController.descargarReporte(req, res));

    // Rutas de Alertas
    router.get('/alertas', requirePermission(PERMISSIONS.CAN_VIEW_REPORTS), (req, res) => reportController.getAlertas(req, res));
    router.put('/alertas/:id/resolver', requirePermission(PERMISSIONS.CAN_VIEW_REPORTS), (req, res) => reportController.marcarAlertaComoResuelta(req, res));

    // Rutas de Configuración
    router.get('/configuracion', requirePermission(PERMISSIONS.CAN_VIEW_REPORTS), (req, res) => reportController.getConfiguracionReportes(req, res));
    router.put('/configuracion', requirePermission(PERMISSIONS.CAN_CONFIGURE_REPORTS), (req, res) => reportController.actualizarConfiguracionReportes(req, res));

    // Rutas de Métricas en Tiempo Real
    router.get('/tiempo-real', requirePermission(PERMISSIONS.CAN_VIEW_REPORTS), (req, res) => reportController.getMetricasTiempoReal(req, res));

    // Estado del Sistema
    router.get('/system-status', requirePermission(PERMISSIONS.CAN_VIEW_REPORTS), (req, res) => reportController.getSystemStatus(req, res));

    // Rutas de Comparaciones
    router.get('/comparacion', requirePermission(PERMISSIONS.CAN_VIEW_REPORTS), (req, res) => reportController.getComparacionPeriodos(req, res));

    return router;
};
