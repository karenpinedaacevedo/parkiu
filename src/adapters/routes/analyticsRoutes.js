/**
 * Analytics Routes
 * 
 * Rutas para análisis, métricas y reportes del parqueadero.
 * Migrado desde reportRoutes para mejor segregación de responsabilidades.
 * 
 * Endpoints:
 * - GET  /api/analytics/kpis → KPIs generales
 * - GET  /api/analytics/realtime → Métricas en tiempo real
 * - GET  /api/analytics/available-date-range → Rango de fechas disponibles
 * - GET  /api/analytics/occupancy/hourly → Ocupación por hora
 * - GET  /api/analytics/occupancy/daily → Ocupación por día
 * - GET  /api/analytics/advanced → Análisis avanzado
 * - GET  /api/analytics/users/behavior → Comportamiento de usuarios
 * - GET  /api/analytics/comparison → Comparación de períodos
 * - GET  /api/analytics/system-status → Estado del sistema
 * - GET  /api/analytics/reservations → Reportes de reservas
 * - GET  /api/analytics/reservations/efficiency → Eficiencia de reservas
 * - POST /api/analytics/export → Exportar datos
 * - GET  /api/analytics/export/:id → Descargar exportación
 */

const express = require('express');
const { authMiddleware } = require('../middlewares/auth/authMiddleware');
const requirePermission = require('../middlewares/auth/requirePermission');
const { PERMISSIONS } = require('../../config/permissions');
const { deprecationMiddleware } = require('../middlewares/deprecation');
const {
    validateGetOccupancyByHour,
    validateGetOccupancyByDay,
    validateGetAdvancedAnalysis,
    validateGetUserBehavior,
    validateGetPeriodComparison,
    validateGetReservationReports,
    validateExportData,
    validateDownloadExport
} = require('../middlewares/analytics/analyticsValidation');

const AnalyticsController = require('../controllers/analyticsController');

// Importar todos los handlers del reportController
// (reutilizaremos los existentes por ahora)
const reportController = require('../controllers/reportController');

module.exports = ({ authService, tokenBlacklist }) => {
    const router = express.Router();

    // Middleware de autenticación
    const authenticate = authMiddleware(authService, tokenBlacklist);

    // Crear controller de analytics (reutilizando handlers de reportController por ahora)
    const analyticsController = new AnalyticsController(
        reportController.getKPIsHandler,
        reportController.getRealtimeMetricsHandler,
        reportController.getOccupancyByHourHandler,
        reportController.getOccupancyByDayHandler,
        reportController.getAdvancedAnalysisHandler,
        reportController.getUserBehaviorHandler,
        reportController.getPeriodComparisonHandler,
        reportController.getSystemStatusHandler,
        reportController.getAvailableDateRangeHandler,
        reportController.getReservationReportsHandler,
        reportController.getReservationEfficiencyHandler,
        reportController.exportDataHandler
    );

    // ============================================
    // ENDPOINTS PRINCIPALES (NUEVA ESTRUCTURA)
    // ============================================

    /**
     * GET /api/analytics/kpis
     * Obtiene los KPIs generales del sistema
     * Reemplaza a: GET /api/reports/kpis
     */
    router.get(
        '/analytics/kpis',
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_REPORTS),
        (req, res) => analyticsController.getKPIs(req, res)
    );

    /**
     * GET /api/analytics/realtime
     * Obtiene métricas en tiempo real
     * Reemplaza a: GET /api/reports/tiempo-real
     */
    router.get(
        '/analytics/realtime',
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_REPORTS),
        (req, res) => analyticsController.getRealtimeMetrics(req, res)
    );

    /**
     * GET /api/analytics/available-date-range
     * Obtiene el rango de fechas disponibles para reportes
     * Reemplaza a: GET /api/reports/available-date-range
     */
    router.get(
        '/analytics/available-date-range',
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_REPORTS),
        (req, res) => analyticsController.getAvailableDateRange(req, res)
    );

    // ============================================
    // ANÁLISIS DE OCUPACIÓN
    // ============================================

    /**
     * GET /api/analytics/occupancy/hourly
     * Obtiene análisis de ocupación por hora
     * Reemplaza a: GET /api/reports/ocupacion/hora
     */
    router.get(
        '/analytics/occupancy/hourly',
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_REPORTS),
        validateGetOccupancyByHour,
        (req, res) => analyticsController.getOccupancyByHour(req, res)
    );

    /**
     * GET /api/analytics/occupancy/daily
     * Obtiene análisis de ocupación por día
     * Reemplaza a: GET /api/reports/ocupacion/dia
     */
    router.get(
        '/analytics/occupancy/daily',
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_REPORTS),
        validateGetOccupancyByDay,
        (req, res) => analyticsController.getOccupancyByDay(req, res)
    );

    // ============================================
    // ANÁLISIS AVANZADO
    // ============================================

    /**
     * GET /api/analytics/advanced
     * Obtiene análisis avanzado del parqueadero
     * Reemplaza a: GET /api/reports/analisis-avanzado
     */
    router.get(
        '/analytics/advanced',
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_ANALYTICS),
        (req, res) => analyticsController.getAdvancedAnalysis(req, res)
    );

    /**
     * GET /api/analytics/users/behavior
     * Obtiene análisis de comportamiento de usuarios
     * Reemplaza a: GET /api/reports/usuarios/comportamiento
     */
    router.get(
        '/analytics/users/behavior',
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_REPORTS),
        (req, res) => analyticsController.getUserBehavior(req, res)
    );

    /**
     * GET /api/analytics/comparison
     * Compara métricas entre diferentes períodos
     * Reemplaza a: GET /api/reports/comparacion
     */
    router.get(
        '/analytics/comparison',
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_REPORTS),
        (req, res) => analyticsController.getPeriodComparison(req, res)
    );

    // ============================================
    // ESTADO DEL SISTEMA
    // ============================================

    /**
     * GET /api/analytics/system-status
     * Obtiene el estado general del sistema
     * Reemplaza a: GET /api/reports/system-status
     */
    router.get(
        '/analytics/system-status',
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_REPORTS),
        (req, res) => analyticsController.getSystemStatus(req, res)
    );

    // ============================================
    // REPORTES DE RESERVAS
    // ============================================

    /**
     * GET /api/analytics/reservations
     * Obtiene reportes detallados de reservas
     * Reemplaza a: GET /api/reports/reservas
     */
    router.get(
        '/analytics/reservations',
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_REPORTS),
        (req, res) => analyticsController.getReservationReports(req, res)
    );

    /**
     * GET /api/analytics/reservations/efficiency
     * Obtiene métricas de eficiencia de reservas
     * Reemplaza a: GET /api/reports/reservas/eficiencia
     */
    router.get(
        '/analytics/reservations/efficiency',
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_REPORTS),
        (req, res) => analyticsController.getReservationEfficiency(req, res)
    );

    // ============================================
    // EXPORTACIÓN
    // ============================================

    /**
     * POST /api/analytics/export
     * Exporta datos en diferentes formatos (CSV, Excel, PDF)
     * Reemplaza a: POST /api/reports/exportar
     */
    router.post(
        '/analytics/export',
        authenticate,
        requirePermission(PERMISSIONS.CAN_EXPORT_REPORTS),
        validateExportData,
        (req, res) => analyticsController.exportData(req, res)
    );

    /**
     * GET /api/analytics/export/:id
     * Descarga un reporte previamente exportado
     * Reemplaza a: GET /api/reports/descargar/:id
     */
    router.get(
        '/analytics/export/:id',
        authenticate,
        requirePermission(PERMISSIONS.CAN_EXPORT_REPORTS),
        validateDownloadExport,
        (req, res) => analyticsController.downloadExport(req, res)
    );

    // ============================================
    // ENDPOINTS LEGACY (con deprecation)
    // ============================================

    /**
     * GET /api/reports/kpis
     * ⚠️ DEPRECATED: Usar GET /api/analytics/kpis en su lugar
     */
    router.get(
        '/reports/kpis',
        deprecationMiddleware('GET /api/analytics/kpis', '3.0.0'),
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_REPORTS),
        (req, res) => analyticsController.getKPIs(req, res)
    );

    /**
     * GET /api/reports/tiempo-real
     * ⚠️ DEPRECATED: Usar GET /api/analytics/realtime en su lugar
     */
    router.get(
        '/reports/tiempo-real',
        deprecationMiddleware('GET /api/analytics/realtime', '3.0.0'),
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_REPORTS),
        (req, res) => analyticsController.getMetricasTiempoReal(req, res)
    );

    /**
     * GET /api/reports/available-date-range
     * ⚠️ DEPRECATED: Usar GET /api/analytics/available-date-range en su lugar
     */
    router.get(
        '/reports/available-date-range',
        deprecationMiddleware('GET /api/analytics/available-date-range', '3.0.0'),
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_REPORTS),
        (req, res) => analyticsController.getAvailableDateRange(req, res)
    );

    /**
     * GET /api/reports/ocupacion/hora
     * ⚠️ DEPRECATED: Usar GET /api/analytics/occupancy/hourly en su lugar
     */
    router.get(
        '/reports/ocupacion/hora',
        deprecationMiddleware('GET /api/analytics/occupancy/hourly', '3.0.0'),
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_REPORTS),
        (req, res) => analyticsController.getOcupacionPorHora(req, res)
    );

    /**
     * GET /api/reports/ocupacion/dia
     * ⚠️ DEPRECATED: Usar GET /api/analytics/occupancy/daily en su lugar
     */
    router.get(
        '/reports/ocupacion/dia',
        deprecationMiddleware('GET /api/analytics/occupancy/daily', '3.0.0'),
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_REPORTS),
        (req, res) => analyticsController.getOcupacionPorDia(req, res)
    );

    /**
     * GET /api/reports/analisis-avanzado
     * ⚠️ DEPRECATED: Usar GET /api/analytics/advanced en su lugar
     */
    router.get(
        '/reports/analisis-avanzado',
        deprecationMiddleware('GET /api/analytics/advanced', '3.0.0'),
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_ANALYTICS),
        (req, res) => analyticsController.getAnalisisAvanzado(req, res)
    );

    /**
     * GET /api/reports/usuarios/comportamiento
     * ⚠️ DEPRECATED: Usar GET /api/analytics/users/behavior en su lugar
     */
    router.get(
        '/reports/usuarios/comportamiento',
        deprecationMiddleware('GET /api/analytics/users/behavior', '3.0.0'),
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_REPORTS),
        (req, res) => analyticsController.getComportamientoUsuarios(req, res)
    );

    /**
     * GET /api/reports/comparacion
     * ⚠️ DEPRECATED: Usar GET /api/analytics/comparison en su lugar
     */
    router.get(
        '/reports/comparacion',
        deprecationMiddleware('GET /api/analytics/comparison', '3.0.0'),
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_REPORTS),
        (req, res) => analyticsController.getComparacionPeriodos(req, res)
    );

    /**
     * GET /api/reports/system-status
     * ⚠️ DEPRECATED: Usar GET /api/analytics/system-status en su lugar
     */
    router.get(
        '/reports/system-status',
        deprecationMiddleware('GET /api/analytics/system-status', '3.0.0'),
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_REPORTS),
        (req, res) => analyticsController.getSystemStatus(req, res)
    );

    /**
     * GET /api/reports/reservas
     * ⚠️ DEPRECATED: Usar GET /api/analytics/reservations en su lugar
     */
    router.get(
        '/reports/reservas',
        deprecationMiddleware('GET /api/analytics/reservations', '3.0.0'),
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_REPORTS),
        (req, res) => analyticsController.getReportesReservas(req, res)
    );

    /**
     * GET /api/reports/reservas/eficiencia
     * ⚠️ DEPRECATED: Usar GET /api/analytics/reservations/efficiency en su lugar
     */
    router.get(
        '/reports/reservas/eficiencia',
        deprecationMiddleware('GET /api/analytics/reservations/efficiency', '3.0.0'),
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_REPORTS),
        (req, res) => analyticsController.getEficienciaReservas(req, res)
    );

    /**
     * POST /api/reports/exportar
     * ⚠️ DEPRECATED: Usar POST /api/analytics/export en su lugar
     */
    router.post(
        '/reports/exportar',
        deprecationMiddleware('POST /api/analytics/export', '3.0.0'),
        authenticate,
        requirePermission(PERMISSIONS.CAN_EXPORT_REPORTS),
        (req, res) => analyticsController.exportarDatos(req, res)
    );

    /**
     * GET /api/reports/descargar/:id
     * ⚠️ DEPRECATED: Usar GET /api/analytics/export/:id en su lugar
     */
    router.get(
        '/reports/descargar/:id',
        deprecationMiddleware('GET /api/analytics/export/:id', '3.0.0'),
        authenticate,
        requirePermission(PERMISSIONS.CAN_EXPORT_REPORTS),
        (req, res) => analyticsController.descargarReporte(req, res)
    );

    return router;
};

