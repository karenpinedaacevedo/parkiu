/**
 * Parking Routes
 * 
 * Rutas unificadas para gestión completa del parqueadero.
 * Fusiona funcionalidad de dashboardRoutes y parkingCellRoutes.
 * 
 * Endpoints:
 * - GET  /api/parking → Estado completo del parqueadero
 * - GET  /api/parking/stats → Estadísticas
 * - GET  /api/parking/recommendations → Recomendaciones
 * - GET  /api/parking/cells → Todas las celdas
 * - GET  /api/parking/cells/:id → Una celda específica
 * - PUT  /api/parking/cells/:id/status → Actualizar estado de una celda
 * - POST /api/parking/cells/bulk-status → Actualizar múltiples celdas
 */

const express = require('express');
const { authMiddleware } = require('../middlewares/auth/authMiddleware');
const requirePermission = require('../middlewares/auth/requirePermission');
const { PERMISSIONS } = require('../../config/permissions');
const { deprecationMiddleware } = require('../middlewares/deprecation');
const {
    validateUpdateCellStatus,
    validateBulkUpdateStatus
} = require('../middlewares/parking/parkingValidation');

const ParkingController = require('../controllers/parkingController');
const ParkingCellRepository = require('../../infrastructure/repositories/parkingCellRepository');
const HistoricalRecordRepository = require('../../infrastructure/repositories/historicalRecordRepository');
const BulkStatusWithHistoryUseCase = require('../../core/usecases/bulkStatusWithHistoryUseCase');
const GetAllParkingCellHandler = require('../../core/services/features/parkingCell/queries/getAllParkingCell/getAllParkingCellHandler');
const UpsertParkingCellHandler = require('../../core/services/features/parkingCell/command/upsertParkingCell/upsertParkingCellHandler');
const GetRecommendationsHandler = require('../../core/services/features/recommendations/queries/getRecommendations/getRecommendationsHandler');
const GetParkingCellWithRecomendationsUseCase = require('../../core/usecases/getParkingCellWithRecomendationsUseCase');

module.exports = ({ authService, tokenBlacklist, io }) => {
    const router = express.Router();

    // Repositorios
    const parkingCellRepository = new ParkingCellRepository(io);
    const historicalRecordRepository = new HistoricalRecordRepository();

    // Handlers y UseCases
    const getRecommendationsHandler = new GetRecommendationsHandler(historicalRecordRepository);
    const getAllParkingCellHandler = new GetAllParkingCellHandler(parkingCellRepository);
    const bulkStatusWithHistoryUseCase = new BulkStatusWithHistoryUseCase(parkingCellRepository, historicalRecordRepository);
    const upsertParkingCellHandler = new UpsertParkingCellHandler(parkingCellRepository);
    const getParkingCellWithRecomendationsUseCase = new GetParkingCellWithRecomendationsUseCase(
        getAllParkingCellHandler,
        getRecommendationsHandler
    );

    // Controller
    const parkingController = new ParkingController(
        getParkingCellWithRecomendationsUseCase,
        bulkStatusWithHistoryUseCase,
        getAllParkingCellHandler,
        upsertParkingCellHandler
    );

    // Middleware de autenticación
    const authenticate = authMiddleware(authService, tokenBlacklist);

    // ============================================
    // ENDPOINTS PRINCIPALES
    // ============================================

    /**
     * GET /api/parking
     * Obtiene el estado completo del parqueadero (celdas + recomendaciones + resumen)
     * Reemplaza a: GET /api/dashboard
     */
    router.get(
        '/parking',
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_DASHBOARD),
        (req, res) => parkingController.getParkingStatus(req, res)
    );

    /**
     * GET /api/parking/stats
     * Obtiene estadísticas del parqueadero
     */
    router.get(
        '/parking/stats',
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_DASHBOARD),
        (req, res) => parkingController.getParkingStats(req, res)
    );

    /**
     * GET /api/parking/recommendations
     * Obtiene solo las recomendaciones
     */
    router.get(
        '/parking/recommendations',
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_DASHBOARD),
        (req, res) => parkingController.getRecommendations(req, res)
    );

    /**
     * GET /api/parking/cells
     * Obtiene todas las celdas de parqueo
     * Reemplaza a: GET /api/parking-cells
     */
    router.get(
        '/parking/cells',
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_PARKING_CELLS),
        (req, res) => parkingController.getAllCells(req, res)
    );

    /**
     * GET /api/parking/cells/:id
     * Obtiene una celda específica por ID
     */
    router.get(
        '/parking/cells/:id',
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_PARKING_CELLS),
        (req, res) => parkingController.getCellById(req, res)
    );

    /**
     * PUT /api/parking/cells/:id/status
     * Actualiza el estado de una celda específica
     * Reemplaza a: PUT /api/parking-cells/:id/status
     */
    router.put(
        '/parking/cells/:id/status',
        authenticate,
        requirePermission(PERMISSIONS.CAN_UPDATE_PARKING_CELLS),
        validateUpdateCellStatus,
        (req, res) => parkingController.updateCellStatus(req, res)
    );

    /**
     * POST /api/parking/cells/bulk-status
     * Actualiza el estado de múltiples celdas a la vez
     * Reemplaza a: POST /api/parking-cells/bulk-status
     */
    router.post(
        '/parking/cells/bulk-status',
        authenticate,
        requirePermission(PERMISSIONS.CAN_BULK_UPDATE_PARKING_CELLS),
        validateBulkUpdateStatus,
        (req, res) => parkingController.bulkUpdateStatus(req, res)
    );

    // ============================================
    // ENDPOINTS LEGACY (con deprecation)
    // ============================================

    /**
     * GET /api/dashboard
     * ⚠️ DEPRECATED: Usar GET /api/parking en su lugar
     */
    router.get(
        '/dashboard',
        deprecationMiddleware('GET /api/parking', '3.0.0', 'Dashboard se movió a /api/parking'),
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_DASHBOARD),
        (req, res) => parkingController.getDashboardData(req, res)
    );

    /**
     * GET /api/parking-cells
     * ⚠️ DEPRECATED: Usar GET /api/parking/cells en su lugar
     */
    router.get(
        '/parking-cells',
        deprecationMiddleware('GET /api/parking/cells', '3.0.0'),
        authenticate,
        requirePermission(PERMISSIONS.CAN_VIEW_PARKING_CELLS),
        (req, res) => parkingController.getAll(req, res)
    );

    /**
     * PUT /api/parking-cells/:id/status
     * ⚠️ DEPRECATED: Usar PUT /api/parking/cells/:id/status en su lugar
     */
    router.put(
        '/parking-cells/:id/status',
        deprecationMiddleware('PUT /api/parking/cells/:id/status', '3.0.0'),
        authenticate,
        requirePermission(PERMISSIONS.CAN_UPDATE_PARKING_CELLS),
        (req, res) => parkingController.updateStatus(req, res)
    );

    /**
     * POST /api/parking-cells/bulk-status
     * ⚠️ DEPRECATED: Usar POST /api/parking/cells/bulk-status en su lugar
     */
    router.post(
        '/parking-cells/bulk-status',
        deprecationMiddleware('POST /api/parking/cells/bulk-status', '3.0.0'),
        authenticate,
        requirePermission(PERMISSIONS.CAN_BULK_UPDATE_PARKING_CELLS),
        (req, res) => parkingController.bulkStatusUpdate(req, res)
    );

    return router;
};

