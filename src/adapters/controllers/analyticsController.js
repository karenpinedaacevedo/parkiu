/**
 * AnalyticsController
 * 
 * Controller dedicado a análisis, métricas y reportes del parqueadero.
 * Migrado desde ReportController para mejor segregación de responsabilidades.
 * 
 * Responsabilidades:
 * - KPIs y métricas generales
 * - Análisis de ocupación (por hora, por día)
 * - Análisis avanzado y predicciones
 * - Comportamiento de usuarios
 * - Reportes de reservas
 * - Exportación de datos
 * - Métricas en tiempo real
 * - Estado del sistema
 * - Comparación de períodos
 * - Configuración de reportes
 */

const logger = require('../../core/utils/logger');

class AnalyticsController {
    constructor(
        getKPIsHandler,
        getRealtimeMetricsHandler,
        getOccupancyByHourHandler,
        getOccupancyByDayHandler,
        getAdvancedAnalysisHandler,
        getUserBehaviorHandler,
        getPeriodComparisonHandler,
        getSystemStatusHandler,
        getAvailableDateRangeHandler,
        getReservationReportsHandler,
        getReservationEfficiencyHandler,
        exportDataHandler
    ) {
        // Handlers de KPIs y métricas
        this.getKPIsHandler = getKPIsHandler;
        this.getRealtimeMetricsHandler = getRealtimeMetricsHandler;
        this.getOccupancyByHourHandler = getOccupancyByHourHandler;
        this.getOccupancyByDayHandler = getOccupancyByDayHandler;
        
        // Handlers de análisis avanzado
        this.getAdvancedAnalysisHandler = getAdvancedAnalysisHandler;
        this.getUserBehaviorHandler = getUserBehaviorHandler;
        this.getPeriodComparisonHandler = getPeriodComparisonHandler;
        
        // Handlers de sistema
        this.getSystemStatusHandler = getSystemStatusHandler;
        this.getAvailableDateRangeHandler = getAvailableDateRangeHandler;
        
        // Handlers de reportes de reservas
        this.getReservationReportsHandler = getReservationReportsHandler;
        this.getReservationEfficiencyHandler = getReservationEfficiencyHandler;
        
        // Handlers de exportación
        this.exportDataHandler = exportDataHandler;
    }

    // ============================================
    // KPIs Y DASHBOARD
    // ============================================

    /**
     * GET /api/analytics/kpis
     * Obtiene los KPIs generales del sistema
     */
    async getKPIs(req, res) {
        try {
            logger.info('📊 Obteniendo KPIs del sistema');
            // Pasar req.query al handler para que pueda usar fechaInicio y fechaFin
            const result = await this.getKPIsHandler.handle(req.query || {});
            
            // El handler devuelve { data: {...}, meta: {...} }
            res.status(200).json({
                success: true,
                data: result.data,
                meta: result.meta,
                message: 'KPIs obtenidos exitosamente'
            });
        } catch (error) {
            logger.error('Error obteniendo KPIs:', error);
            this.handleUnexpectedError(error, res);
        }
    }

    /**
     * GET /api/analytics/realtime
     * Obtiene métricas en tiempo real del parqueadero
     */
    async getRealtimeMetrics(req, res) {
        try {
            logger.info('⚡ Obteniendo métricas en tiempo real');
            const metrics = await this.getRealtimeMetricsHandler.handle();
            
            res.status(200).json({
                success: true,
                data: metrics,
                timestamp: new Date().toISOString()
            });
        } catch (error) {
            logger.error('Error obteniendo métricas en tiempo real:', error);
            this.handleUnexpectedError(error, res);
        }
    }

    /**
     * GET /api/analytics/available-date-range
     * Obtiene el rango de fechas disponibles para reportes
     */
    async getAvailableDateRange(req, res) {
        try {
            logger.info('📅 Obteniendo rango de fechas disponibles');
            const dateRange = await this.getAvailableDateRangeHandler.handle();
            
            res.status(200).json({
                success: true,
                data: dateRange
            });
        } catch (error) {
            logger.error('Error obteniendo rango de fechas:', error);
            this.handleUnexpectedError(error, res);
        }
    }

    // ============================================
    // ANÁLISIS DE OCUPACIÓN
    // ============================================

    /**
     * GET /api/analytics/occupancy/hourly
     * Obtiene análisis de ocupación por hora
     */
    async getOccupancyByHour(req, res) {
        try {
            const { fecha } = req.query;
            logger.info('📈 Obteniendo ocupación por hora', { fecha });
            
            const occupancy = await this.getOccupancyByHourHandler.handle({ fecha });
            
            res.status(200).json({
                success: true,
                data: occupancy
            });
        } catch (error) {
            logger.error('Error obteniendo ocupación por hora:', error);
            this.handleUnexpectedError(error, res);
        }
    }

    /**
     * GET /api/analytics/occupancy/daily
     * Obtiene análisis de ocupación por día
     */
    async getOccupancyByDay(req, res) {
        try {
            const { fechaInicio, fechaFin } = req.query;
            logger.info('📊 Obteniendo ocupación por día', { fechaInicio, fechaFin });
            
            const occupancy = await this.getOccupancyByDayHandler.handle({ 
                fechaInicio, 
                fechaFin 
            });
            
            res.status(200).json({
                success: true,
                data: occupancy
            });
        } catch (error) {
            logger.error('Error obteniendo ocupación por día:', error);
            this.handleUnexpectedError(error, res);
        }
    }

    // ============================================
    // ANÁLISIS AVANZADO
    // ============================================

    /**
     * GET /api/analytics/advanced
     * Obtiene análisis avanzado del parqueadero
     */
    async getAdvancedAnalysis(req, res) {
        try {
            const { fechaInicio, fechaFin } = req.query;
            logger.info('🔬 Obteniendo análisis avanzado', { fechaInicio, fechaFin });
            
            const analysis = await this.getAdvancedAnalysisHandler.handle({
                fechaInicio,
                fechaFin
            });
            
            res.status(200).json({
                success: true,
                data: analysis
            });
        } catch (error) {
            logger.error('Error obteniendo análisis avanzado:', error);
            this.handleUnexpectedError(error, res);
        }
    }

    /**
     * GET /api/analytics/users/behavior
     * Obtiene análisis de comportamiento de usuarios
     */
    async getUserBehavior(req, res) {
        try {
            const { fechaInicio, fechaFin } = req.query;
            logger.info('👥 Obteniendo comportamiento de usuarios', { fechaInicio, fechaFin });
            
            const behavior = await this.getUserBehaviorHandler.handle({
                fechaInicio,
                fechaFin
            });
            
            res.status(200).json({
                success: true,
                data: behavior
            });
        } catch (error) {
            logger.error('Error obteniendo comportamiento de usuarios:', error);
            this.handleUnexpectedError(error, res);
        }
    }

    /**
     * GET /api/analytics/comparison
     * Compara métricas entre diferentes períodos
     */
    async getPeriodComparison(req, res) {
        try {
            const { periodo1Inicio, periodo1Fin, periodo2Inicio, periodo2Fin } = req.query;
            logger.info('🔄 Comparando períodos');
            
            const comparison = await this.getPeriodComparisonHandler.handle({
                periodo1Inicio,
                periodo1Fin,
                periodo2Inicio,
                periodo2Fin
            });
            
            res.status(200).json({
                success: true,
                data: comparison
            });
        } catch (error) {
            logger.error('Error comparando períodos:', error);
            this.handleUnexpectedError(error, res);
        }
    }

    // ============================================
    // ESTADO DEL SISTEMA
    // ============================================

    /**
     * GET /api/analytics/system-status
     * Obtiene el estado general del sistema
     */
    async getSystemStatus(req, res) {
        try {
            logger.info('🖥️ Obteniendo estado del sistema');
            
            const status = await this.getSystemStatusHandler.handle();
            
            res.status(200).json({
                success: true,
                data: status
            });
        } catch (error) {
            logger.error('Error obteniendo estado del sistema:', error);
            this.handleUnexpectedError(error, res);
        }
    }

    // ============================================
    // REPORTES DE RESERVAS
    // ============================================

    /**
     * GET /api/analytics/reservations
     * Obtiene reportes detallados de reservas
     */
    async getReservationReports(req, res) {
        try {
            const { fechaInicio, fechaFin, estado } = req.query;
            logger.info('📋 Obteniendo reportes de reservas', { fechaInicio, fechaFin, estado });
            
            const reports = await this.getReservationReportsHandler.handle({
                fechaInicio,
                fechaFin,
                estado
            });
            
            res.status(200).json({
                success: true,
                data: reports
            });
        } catch (error) {
            logger.error('Error obteniendo reportes de reservas:', error);
            this.handleUnexpectedError(error, res);
        }
    }

    /**
     * GET /api/analytics/reservations/efficiency
     * Obtiene métricas de eficiencia de reservas
     */
    async getReservationEfficiency(req, res) {
        try {
            const { fechaInicio, fechaFin } = req.query;
            logger.info('⚡ Obteniendo eficiencia de reservas', { fechaInicio, fechaFin });
            
            const efficiency = await this.getReservationEfficiencyHandler.handle({
                fechaInicio,
                fechaFin
            });
            
            res.status(200).json({
                success: true,
                data: efficiency
            });
        } catch (error) {
            logger.error('Error obteniendo eficiencia de reservas:', error);
            this.handleUnexpectedError(error, res);
        }
    }

    // ============================================
    // EXPORTACIÓN
    // ============================================

    /**
     * POST /api/analytics/export
     * Exporta datos en diferentes formatos (CSV, Excel, PDF)
     */
    async exportData(req, res) {
        try {
            const { tipo, formato, fechaInicio, fechaFin, filtros } = req.body;
            logger.info('📤 Exportando datos', { tipo, formato });
            
            const result = await this.exportDataHandler.handle({
                tipo,
                formato,
                fechaInicio,
                fechaFin,
                filtros
            });
            
            // Si es descarga directa
            if (result.buffer) {
                res.setHeader('Content-Type', result.contentType);
                res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
                return res.send(result.buffer);
            }
            
            // Si es URL de descarga
            res.status(200).json({
                success: true,
                data: {
                    downloadUrl: result.downloadUrl,
                    filename: result.filename,
                    expiresAt: result.expiresAt
                },
                message: 'Datos exportados exitosamente'
            });
        } catch (error) {
            logger.error('Error exportando datos:', error);
            this.handleUnexpectedError(error, res);
        }
    }

    /**
     * GET /api/analytics/export/:id
     * Descarga un reporte previamente exportado
     */
    async downloadExport(req, res) {
        try {
            const { id } = req.params;
            logger.info('📥 Descargando reporte', { id });
            
            // Buscar archivo de exportación
            const exportFile = await this.exportDataHandler.getExportFile(id);
            
            if (!exportFile) {
                return res.status(404).json({
                    success: false,
                    message: 'Archivo de exportación no encontrado o expirado'
                });
            }
            
            res.setHeader('Content-Type', exportFile.contentType);
            res.setHeader('Content-Disposition', `attachment; filename="${exportFile.filename}"`);
            res.send(exportFile.buffer);
        } catch (error) {
            logger.error('Error descargando reporte:', error);
            this.handleUnexpectedError(error, res);
        }
    }

    // ============================================
    // MÉTODOS LEGACY (backward compatibility)
    // ============================================

    /**
     * @deprecated Usar getOccupancyByHour en su lugar
     */
    async getOcupacionPorHora(req, res) {
        logger.warn('⚠️ DEPRECATED: getOcupacionPorHora llamado, usar getOccupancyByHour');
        return this.getOccupancyByHour(req, res);
    }

    /**
     * @deprecated Usar getOccupancyByDay en su lugar
     */
    async getOcupacionPorDia(req, res) {
        logger.warn('⚠️ DEPRECATED: getOcupacionPorDia llamado, usar getOccupancyByDay');
        return this.getOccupancyByDay(req, res);
    }

    /**
     * @deprecated Usar getAdvancedAnalysis en su lugar
     */
    async getAnalisisAvanzado(req, res) {
        logger.warn('⚠️ DEPRECATED: getAnalisisAvanzado llamado, usar getAdvancedAnalysis');
        return this.getAdvancedAnalysis(req, res);
    }

    /**
     * @deprecated Usar getUserBehavior en su lugar
     */
    async getComportamientoUsuarios(req, res) {
        logger.warn('⚠️ DEPRECATED: getComportamientoUsuarios llamado, usar getUserBehavior');
        return this.getUserBehavior(req, res);
    }

    /**
     * @deprecated Usar getReservationReports en su lugar
     */
    async getReportesReservas(req, res) {
        logger.warn('⚠️ DEPRECATED: getReportesReservas llamado, usar getReservationReports');
        return this.getReservationReports(req, res);
    }

    /**
     * @deprecated Usar getReservationEfficiency en su lugar
     */
    async getEficienciaReservas(req, res) {
        logger.warn('⚠️ DEPRECATED: getEficienciaReservas llamado, usar getReservationEfficiency');
        return this.getReservationEfficiency(req, res);
    }

    /**
     * @deprecated Usar exportData en su lugar
     */
    async exportarDatos(req, res) {
        logger.warn('⚠️ DEPRECATED: exportarDatos llamado, usar exportData');
        return this.exportData(req, res);
    }

    /**
     * @deprecated Usar downloadExport en su lugar
     */
    async descargarReporte(req, res) {
        logger.warn('⚠️ DEPRECATED: descargarReporte llamado, usar downloadExport');
        return this.downloadExport(req, res);
    }

    /**
     * @deprecated Usar getRealtimeMetrics en su lugar
     */
    async getMetricasTiempoReal(req, res) {
        logger.warn('⚠️ DEPRECATED: getMetricasTiempoReal llamado, usar getRealtimeMetrics');
        return this.getRealtimeMetrics(req, res);
    }

    /**
     * @deprecated Usar getPeriodComparison en su lugar
     */
    async getComparacionPeriodos(req, res) {
        logger.warn('⚠️ DEPRECATED: getComparacionPeriodos llamado, usar getPeriodComparison');
        return this.getPeriodComparison(req, res);
    }

    // ============================================
    // HELPERS
    // ============================================

    handleUnexpectedError(error, res) {
        logger.error('Error inesperado en AnalyticsController:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Error interno'
        });
    }
}

module.exports = AnalyticsController;

