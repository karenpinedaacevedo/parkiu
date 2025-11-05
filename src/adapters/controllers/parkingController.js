/**
 * ParkingController
 * 
 * Controller unificado para gestión completa del parqueadero.
 * Fusiona funcionalidad de DashboardController y ParkingCellController.
 * 
 * Responsabilidades:
 * - Obtener estado completo del parqueadero (dashboard)
 * - CRUD de celdas de parqueo
 * - Actualización de estados (individual y masiva)
 * - Estadísticas del parqueadero
 * - Recomendaciones
 */

const BulkStatusUpdateCommand = require('../../core/services/features/parkingCell/command/bulkStatusUpdate/bulkStatusUpdateCommand');
const UpsertParkingCellCommand = require('../../core/services/features/parkingCell/command/upsertParkingCell/upsertParkingCellCommand');
const logger = require('../../core/utils/logger');
const auditService = require('../../core/services/auditService');
const { createError, ERROR_MESSAGES } = require('../../shared/utils/errorMessages');

class ParkingController {
    constructor(
        getParkingCellWithRecomendationsUseCase,
        bulkStatusWithHistoryUseCase,
        getAllParkingCellHandler,
        upsertParkingCellHandler
    ) {
        // Handlers del dashboard
        this.getParkingCellWithRecomendationsUseCase = getParkingCellWithRecomendationsUseCase;
        
        // Handlers de celdas
        this.bulkStatusWithHistoryUseCase = bulkStatusWithHistoryUseCase;
        this.getAllParkingCellHandler = getAllParkingCellHandler;
        this.upsertParkingCellHandler = upsertParkingCellHandler;
    }

    // ============================================
    // DASHBOARD / ESTADO COMPLETO
    // ============================================

    /**
     * GET /api/parking
     * Obtiene el estado completo del parqueadero (celdas + recomendaciones)
     * Equivalente al antiguo GET /api/dashboard
     */
    async getParkingStatus(req, res) {
        try {
            const { parkingCells, recommendations } = await this.getParkingCellWithRecomendationsUseCase.execute();

            // Calcular resumen
            const summary = {
                total: parkingCells.length,
                available: parkingCells.filter(c => c.state === 'libre').length,
                occupied: parkingCells.filter(c => c.state === 'ocupado').length,
                reserved: parkingCells.filter(c => c.state === 'reservado').length,
                disabled: parkingCells.filter(c => c.state === 'deshabilitado').length
            };

            // Formato mejorado (mantener backward compatibility con mobile)
            const formattedCells = parkingCells.map(cell => ({
                parquederoid: cell.idStatic,
                Estado: cell.state,
                // Formato nuevo adicional
                id: cell.id || cell._id,
                idStatic: cell.idStatic,
                state: cell.state,
                reservationDetails: cell.reservationDetails
            }));

            return res.status(200).json({
                // Formato legacy (backward compatibility)
                Parqueaderos: formattedCells,
                Recomendaciones: recommendations,
                
                // Formato nuevo
                cells: formattedCells,
                recommendations: recommendations,
                summary: summary,
                lastUpdate: new Date().toISOString()
            });
        } catch (error) {
            logger.error('Error en getParkingStatus:', error.message);
            return res.status(500).json({
                message: 'Error interno al obtener el estado del parqueadero',
                error: error.message
            });
        }
    }

    /**
     * GET /api/parking/stats
     * Obtiene estadísticas del parqueadero
     */
    async getParkingStats(req, res) {
        try {
            const { parkingCells } = await this.getParkingCellWithRecomendationsUseCase.execute();

            const stats = {
                total: parkingCells.length,
                available: parkingCells.filter(c => c.state === 'libre').length,
                occupied: parkingCells.filter(c => c.state === 'ocupado').length,
                reserved: parkingCells.filter(c => c.state === 'reservado').length,
                disabled: parkingCells.filter(c => c.state === 'deshabilitado').length,
                occupancyRate: parkingCells.length > 0 
                    ? ((parkingCells.filter(c => c.state === 'ocupado' || c.state === 'reservado').length / parkingCells.length) * 100).toFixed(2)
                    : 0,
                availabilityRate: parkingCells.length > 0
                    ? ((parkingCells.filter(c => c.state === 'libre').length / parkingCells.length) * 100).toFixed(2)
                    : 0
            };

            return res.status(200).json({
                success: true,
                data: stats
            });
        } catch (error) {
            logger.error('Error en getParkingStats:', error.message);
            return res.status(500).json({
                message: 'Error al obtener estadísticas',
                error: error.message
            });
        }
    }

    /**
     * GET /api/parking/recommendations
     * Obtiene solo las recomendaciones
     */
    async getRecommendations(req, res) {
        try {
            const { recommendations } = await this.getParkingCellWithRecomendationsUseCase.execute();

            return res.status(200).json({
                success: true,
                data: recommendations
            });
        } catch (error) {
            logger.error('Error en getRecommendations:', error.message);
            return res.status(500).json({
                message: 'Error al obtener recomendaciones',
                error: error.message
            });
        }
    }

    // ============================================
    // GESTIÓN DE CELDAS
    // ============================================

    /**
     * GET /api/parking/cells
     * Obtiene todas las celdas de parqueo
     */
    async getAllCells(req, res) {
        try {
            const data = await this.getAllParkingCellHandler.handle();
            res.status(200).json(data);
        } catch (error) {
            logger.error('Error obteniendo celdas', { error: error.message });
            res.status(500).json({ error: 'Error interno' });
        }
    }

    /**
     * GET /api/parking/cells/:id
     * Obtiene una celda específica por ID
     */
    async getCellById(req, res) {
        try {
            const { id } = req.params;
            const allCells = await this.getAllParkingCellHandler.handle();
            const cell = allCells.find(c => c.idStatic === id || c.id === id || c._id?.toString() === id);

            if (!cell) {
                return res.status(404).json({
                    message: `Celda ${id} no encontrada`
                });
            }

            res.status(200).json({
                success: true,
                data: cell
            });
        } catch (error) {
            logger.error('Error obteniendo celda', { error: error.message });
            res.status(500).json({ error: 'Error interno' });
        }
    }

    /**
     * PUT /api/parking/cells/:id/status
     * Actualiza el estado de una celda específica
     */
    async updateCellStatus(req, res) {
        try {
            const { id } = req.params;
            const { state, reservationDetails } = new UpsertParkingCellCommand(req.body);
            const command = new UpsertParkingCellCommand({
                idStatic: id,
                state,
                reservationDetails
            });
            await this.upsertParkingCellHandler.handle(command);
            
            // 📋 AUDITORÍA: Estado de celda actualizado
            await auditService.log({
                userId: req.user?.id,
                userEmail: req.user?.email,
                userName: req.user?.username || 'Sistema',
                action: 'CELL_STATUS_UPDATED',
                module: 'PARKING_CELLS',
                description: `Estado de celda ${id} actualizado a "${state}"`,
                resourceId: id,
                newData: { state, reservationDetails },
                ip: req.ip || req.connection?.remoteAddress,
                userAgent: req.get('user-agent'),
                success: true
            });
            
            res.status(200).json({ 
                success: true,
                message: 'Estado actualizado exitosamente' 
            });
        } catch (error) {
            logger.error('Error actualizando estado de celda', { error: error.message });
            
            // 📋 AUDITORÍA: Error
            await auditService.log({
                userId: req.user?.id,
                userEmail: req.user?.email,
                userName: req.user?.username || 'Sistema',
                action: 'CELL_STATUS_UPDATED',
                module: 'PARKING_CELLS',
                description: `Error al actualizar estado de celda ${req.params.id}`,
                resourceId: req.params.id,
                ip: req.ip || req.connection?.remoteAddress,
                userAgent: req.get('user-agent'),
                success: false,
                errorMessage: error.message
            });
            
            const errorResponse = createError('CELL', 'UPDATE_FAILED', error.message, 'ERR_CELL_004');
            res.status(400).json(errorResponse);
        }
    }

    /**
     * POST /api/parking/cells/bulk-status
     * Actualiza el estado de múltiples celdas a la vez
     */
    async bulkUpdateStatus(req, res) {
        try {
            const data = new BulkStatusUpdateCommand(req.body);
            await this.bulkStatusWithHistoryUseCase.execute(data);
            
            // 📋 AUDITORÍA: Actualización masiva de estado de celdas
            await auditService.log({
                userId: req.user?.id,
                userEmail: req.user?.email,
                userName: req.user?.username || 'Sistema',
                action: 'CELLS_BULK_UPDATED',
                module: 'PARKING_CELLS',
                description: `Actualización masiva de estado de celdas`,
                newData: req.body,
                ip: req.ip || req.connection?.remoteAddress,
                userAgent: req.get('user-agent'),
                success: true
            });
            
            res.status(200).json({ 
                success: true,
                message: "Estados actualizados exitosamente" 
            });
        } catch (error) {
            logger.error("Error in bulkUpdateStatus:", error);
            
            // 📋 AUDITORÍA: Error
            await auditService.log({
                userId: req.user?.id,
                userEmail: req.user?.email,
                userName: req.user?.username || 'Sistema',
                action: 'CELLS_BULK_UPDATED',
                module: 'PARKING_CELLS',
                description: 'Error en actualización masiva de celdas',
                ip: req.ip || req.connection?.remoteAddress,
                userAgent: req.get('user-agent'),
                success: false,
                errorMessage: error.message
            });
            
            const errorResponse = createError('CELL', 'BULK_UPDATE_FAILED', error.message, 'ERR_CELL_006');
            res.status(500).json(errorResponse);
        }
    }

    // ============================================
    // MÉTODOS LEGACY (mantener temporalmente)
    // ============================================

    /**
     * @deprecated Usar getParkingStatus en su lugar
     */
    async getDashboardData(req, res) {
        logger.warn('⚠️ DEPRECATED: getDashboardData llamado, usar getParkingStatus');
        return this.getParkingStatus(req, res);
    }

    /**
     * @deprecated Usar getAllCells en su lugar
     */
    async getAll(req, res) {
        logger.warn('⚠️ DEPRECATED: getAll llamado, usar getAllCells');
        return this.getAllCells(req, res);
    }

    /**
     * @deprecated Usar updateCellStatus en su lugar
     */
    async updateStatus(req, res) {
        logger.warn('⚠️ DEPRECATED: updateStatus llamado, usar updateCellStatus');
        return this.updateCellStatus(req, res);
    }

    /**
     * @deprecated Usar bulkUpdateStatus en su lugar
     */
    async bulkStatusUpdate(req, res) {
        logger.warn('⚠️ DEPRECATED: bulkStatusUpdate llamado, usar bulkUpdateStatus');
        return this.bulkUpdateStatus(req, res);
    }
}

module.exports = ParkingController;

