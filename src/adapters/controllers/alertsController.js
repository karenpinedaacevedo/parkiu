/**
 * AlertsController
 * 
 * Controller dedicado a alertas, predicciones, recomendaciones y configuración.
 * Migrado desde ReportController para mejor segregación de responsabilidades.
 * 
 * Responsabilidades:
 * - Gestión de alertas del sistema
 * - Predicciones de ocupación y demanda
 * - Recomendaciones para usuarios
 * - Configuración de alertas y reportes
 */

const logger = require('../../core/utils/logger');

class AlertsController {
    constructor(
        getAlertsHandler,
        markAlertAsResolvedHandler,
        getPredictionsHandler,
        getRecommendationsHandler,
        getReportConfigurationHandler,
        updateReportConfigurationHandler
    ) {
        // Handlers de alertas
        this.getAlertsHandler = getAlertsHandler;
        this.markAlertAsResolvedHandler = markAlertAsResolvedHandler;
        
        // Handlers de predicciones
        this.getPredictionsHandler = getPredictionsHandler;
        
        // Handlers de recomendaciones
        this.getRecommendationsHandler = getRecommendationsHandler;
        
        // Handlers de configuración
        this.getReportConfigurationHandler = getReportConfigurationHandler;
        this.updateReportConfigurationHandler = updateReportConfigurationHandler;
    }

    // ============================================
    // ALERTAS DEL SISTEMA
    // ============================================

    /**
     * GET /api/alerts
     * Obtiene todas las alertas del sistema
     */
    async getAlerts(req, res) {
        try {
            const { tipo, prioridad, estado, fechaInicio, fechaFin } = req.query;
            logger.info('🚨 Obteniendo alertas del sistema', { tipo, prioridad, estado });
            
            const alerts = await this.getAlertsHandler.handle({
                tipo,
                prioridad,
                estado,
                fechaInicio,
                fechaFin
            });
            
            res.status(200).json({
                success: true,
                data: alerts
            });
        } catch (error) {
            logger.error('Error obteniendo alertas:', error);
            this.handleUnexpectedError(error, res);
        }
    }

    /**
     * PUT /api/alerts/:id/resolve
     * Marca una alerta como resuelta
     */
    async resolveAlert(req, res) {
        try {
            const { id } = req.params;
            const { resolucion, resueltoBy } = req.body;
            logger.info('✅ Resolviendo alerta', { id });
            
            await this.markAlertAsResolvedHandler.handle({
                alertId: id,
                resolucion,
                resueltoBy: resueltoBy || req.user?.id
            });
            
            res.status(200).json({
                success: true,
                message: 'Alerta resuelta exitosamente'
            });
        } catch (error) {
            logger.error('Error resolviendo alerta:', error);
            this.handleUnexpectedError(error, res);
        }
    }

    // ============================================
    // PREDICCIONES
    // ============================================

    /**
     * GET /api/alerts/predictions
     * Obtiene predicciones de ocupación y demanda
     */
    async getPredictions(req, res) {
        try {
            const { tipo, horizonte } = req.query;
            logger.info('🔮 Obteniendo predicciones', { tipo, horizonte });
            
            const predictions = await this.getPredictionsHandler.handle({
                tipo,
                horizonte: horizonte ? parseInt(horizonte) : 24
            });
            
            res.status(200).json({
                success: true,
                data: predictions
            });
        } catch (error) {
            logger.error('Error obteniendo predicciones:', error);
            this.handleUnexpectedError(error, res);
        }
    }

    // ============================================
    // RECOMENDACIONES
    // ============================================

    /**
     * GET /api/alerts/recommendations
     * Obtiene recomendaciones para optimización del sistema
     */
    async getRecommendations(req, res) {
        try {
            const { tipo } = req.query;
            logger.info('💡 Obteniendo recomendaciones', { tipo });
            
            const recommendations = await this.getRecommendationsHandler.handle({
                tipo
            });
            
            res.status(200).json({
                success: true,
                data: recommendations
            });
        } catch (error) {
            logger.error('Error obteniendo recomendaciones:', error);
            this.handleUnexpectedError(error, res);
        }
    }

    // ============================================
    // CONFIGURACIÓN
    // ============================================

    /**
     * GET /api/alerts/configuration
     * Obtiene la configuración de alertas y reportes
     */
    async getConfiguration(req, res) {
        try {
            logger.info('⚙️ Obteniendo configuración de alertas');
            
            const config = await this.getReportConfigurationHandler.execute();
            
            res.status(200).json({
                success: true,
                data: config
            });
        } catch (error) {
            logger.error('Error obteniendo configuración:', error);
            this.handleUnexpectedError(error, res);
        }
    }

    /**
     * PUT /api/alerts/configuration
     * Actualiza la configuración de alertas y reportes
     */
    async updateConfiguration(req, res) {
        try {
            const config = req.body;
            logger.info('⚙️ Actualizando configuración de alertas');
            
            const updated = await this.updateReportConfigurationHandler.execute(
                config,
                req.user?.id
            );
            
            res.status(200).json({
                success: true,
                data: updated,
                message: 'Configuración actualizada exitosamente'
            });
        } catch (error) {
            logger.error('Error actualizando configuración:', error);
            this.handleUnexpectedError(error, res);
        }
    }

    // ============================================
    // MÉTODOS LEGACY (backward compatibility)
    // ============================================

    /**
     * @deprecated Usar getAlerts en su lugar
     */
    async getAlertas(req, res) {
        logger.warn('⚠️ DEPRECATED: getAlertas llamado, usar getAlerts');
        return this.getAlerts(req, res);
    }

    /**
     * @deprecated Usar resolveAlert en su lugar
     */
    async marcarAlertaComoResuelta(req, res) {
        logger.warn('⚠️ DEPRECATED: marcarAlertaComoResuelta llamado, usar resolveAlert');
        return this.resolveAlert(req, res);
    }

    /**
     * @deprecated Usar getPredictions en su lugar
     */
    async getPredicciones(req, res) {
        logger.warn('⚠️ DEPRECATED: getPredicciones llamado, usar getPredictions');
        return this.getPredictions(req, res);
    }

    /**
     * @deprecated Usar getRecommendations en su lugar
     */
    async getRecomendaciones(req, res) {
        logger.warn('⚠️ DEPRECATED: getRecomendaciones llamado, usar getRecommendations');
        return this.getRecommendations(req, res);
    }

    /**
     * @deprecated Usar getConfiguration en su lugar
     */
    async getConfiguracionReportes(req, res) {
        logger.warn('⚠️ DEPRECATED: getConfiguracionReportes llamado, usar getConfiguration');
        return this.getConfiguration(req, res);
    }

    /**
     * @deprecated Usar updateConfiguration en su lugar
     */
    async actualizarConfiguracionReportes(req, res) {
        logger.warn('⚠️ DEPRECATED: actualizarConfiguracionReportes llamado, usar updateConfiguration');
        return this.updateConfiguration(req, res);
    }

    // ============================================
    // HELPERS
    // ============================================

    handleUnexpectedError(error, res) {
        logger.error('Error inesperado en AlertsController:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Error interno'
        });
    }
}

module.exports = AlertsController;

