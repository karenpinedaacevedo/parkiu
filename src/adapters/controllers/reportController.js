const logger = require('../../core/utils/logger');
const ReportConfigurationRepository = require('../../infrastructure/repositories/reportConfigurationRepository');
const GetReportConfigurationHandler = require('../../core/services/features/reports/queries/getReportConfiguration/getReportConfigurationHandler');
const UpdateReportConfigurationHandler = require('../../core/services/features/reports/commands/updateReportConfiguration/updateReportConfigurationHandler');
const ExportUsersDataHandler = require('../../core/services/features/reports/queries/exportUsersData/exportUsersDataHandler');
const ExportUsersDataQuery = require('../../core/services/features/reports/queries/exportUsersData/exportUsersDataQuery');
const DownloadReportHandler = require('../../core/services/features/reports/queries/downloadReport/downloadReportHandler');
const DownloadReportQuery = require('../../core/services/features/reports/queries/downloadReport/downloadReportQuery');
const GetPredictionsHandler = require('../../core/services/features/reports/queries/getPredictions/getPredictionsHandler');
const GetPredictionsQuery = require('../../core/services/features/reports/queries/getPredictions/getPredictionsQuery');
const MarkAlertAsResolvedHandler = require('../../core/services/features/reports/commands/markAlertAsResolved/markAlertAsResolvedHandler');
const MarkAlertAsResolvedCommand = require('../../core/services/features/reports/commands/markAlertAsResolved/markAlertAsResolvedCommand');
const GetRealtimeMetricsHandler = require('../../core/services/features/reports/queries/getRealtimeMetrics/getRealtimeMetricsHandler');
const GetRealtimeMetricsQuery = require('../../core/services/features/reports/queries/getRealtimeMetrics/getRealtimeMetricsQuery');
const GetAlertsHandler = require('../../core/services/features/reports/queries/getAlerts/getAlertsHandler');
const GetAlertsQuery = require('../../core/services/features/reports/queries/getAlerts/getAlertsQuery');
const GetAdvancedAnalysisHandler = require('../../core/services/features/reports/queries/getAdvancedAnalysis/getAdvancedAnalysisHandler');
const GetAdvancedAnalysisQuery = require('../../core/services/features/reports/queries/getAdvancedAnalysis/getAdvancedAnalysisQuery');
const GetKPIsByPeriodHandler = require('../../core/services/features/reports/queries/getKPIsByPeriod/getKPIsByPeriodHandler');
const GetKPIsByPeriodQuery = require('../../core/services/features/reports/queries/getKPIsByPeriod/getKPIsByPeriodQuery');
const GetUserBehaviorHandler = require('../../core/services/features/reports/queries/getUserBehavior/getUserBehaviorHandler');
const GetUserBehaviorQuery = require('../../core/services/features/reports/queries/getUserBehavior/getUserBehaviorQuery');
const GetPeriodComparisonHandler = require('../../core/services/features/reports/queries/getPeriodComparison/getPeriodComparisonHandler');
const GetPeriodComparisonQuery = require('../../core/services/features/reports/queries/getPeriodComparison/getPeriodComparisonQuery');
const GetOccupancyByHourHandler = require('../../core/services/features/reports/queries/getOccupancyByHour/getOccupancyByHourHandler');
const GetOccupancyByHourQuery = require('../../core/services/features/reports/queries/getOccupancyByHour/getOccupancyByHourQuery');
const GetKPIsHandler = require('../../core/services/features/reports/queries/getKPIs/getKPIsHandler');
const GetKPIsQuery = require('../../core/services/features/reports/queries/getKPIs/getKPIsQuery');
const GetOccupancyByDayHandler = require('../../core/services/features/reports/queries/getOccupancyByDay/getOccupancyByDayHandler');
const GetOccupancyByDayQuery = require('../../core/services/features/reports/queries/getOccupancyByDay/getOccupancyByDayQuery');
const GetSystemStatusHandler = require('../../core/services/features/reports/queries/getSystemStatus/getSystemStatusHandler');
const GetSystemStatusQuery = require('../../core/services/features/reports/queries/getSystemStatus/getSystemStatusQuery');
const GetRecommendationsHandler = require('../../core/services/features/reports/queries/getRecommendations/getRecommendationsHandler');
const GetRecommendationsQuery = require('../../core/services/features/reports/queries/getRecommendations/getRecommendationsQuery');
const GetAvailableDateRangeHandler = require('../../core/services/features/reports/queries/getAvailableDateRange/getAvailableDateRangeHandler');
const GetAvailableDateRangeQuery = require('../../core/services/features/reports/queries/getAvailableDateRange/getAvailableDateRangeQuery');
const GetReservationReportsHandler = require('../../core/services/features/reports/queries/getReservationReports/getReservationReportsHandler');
const GetReservationReportsQuery = require('../../core/services/features/reports/queries/getReservationReports/getReservationReportsQuery');
const GetReservationEfficiencyHandler = require('../../core/services/features/reports/queries/getReservationEfficiency/getReservationEfficiencyHandler');
const GetReservationEfficiencyQuery = require('../../core/services/features/reports/queries/getReservationEfficiency/getReservationEfficiencyQuery');
const ExportDataHandler = require('../../core/services/features/reports/commands/exportData/exportDataHandler');
const ExportDataCommand = require('../../core/services/features/reports/commands/exportData/exportDataCommand');
const UserRepository = require('../../infrastructure/repositories/userRepository');
const RoleRepository = require('../../infrastructure/repositories/roleRepository');
const SystemAlertRepository = require('../../infrastructure/repositories/systemAlertRepository');
const ReservationRepository = require('../../infrastructure/repositories/reservationRepository');
const ParkingCellRepository = require('../../infrastructure/repositories/parkingCellRepository');
const HistoricalRecordRepository = require('../../infrastructure/repositories/historicalRecordRepository');
const DailyStatsRepository = require('../../infrastructure/repositories/dailyStatsRepository');
const auditService = require('../../core/services/auditService');
const predictionService = require('../../core/services/predictionService');

/**
 * ⚠️ LEGACY CONTROLLER - NECESITA REFACTORIZACIÓN ⚠️
 * 
 * PROBLEMAS DETECTADOS:
 * - 2,206 líneas (debería ser ~100-200) ❌ 10x MÁS GRANDE
 * - 42 accesos directos a modelos MongoDB ❌ VIOLACIÓN MASIVA
 * - 21 métodos con lógica de negocio ❌ DEBEN SER HANDLERS CQRS
 * - Violación masiva de Clean Architecture ❌ GOD OBJECT
 * 
 * MODELOS ACCEDIDOS DIRECTAMENTE:
 * - DailyStats (10 veces)
 * - ParkingCell (10 veces)
 * - Reservation (8 veces)
 * - User (7 veces)
 * - HistoricalRecord (4 veces)
 * - SystemAlert (2 veces)
 * - RecommendationRuleRepository (1 vez - ¡debería estar!)
 * 
 * PLAN DE MIGRACIÓN COMPLETO (21 métodos):
 * Cada método debe convertirse en un Query/Command Handler:
 * 
 * [ ] 1. getKPIs → GetKPIsQuery/Handler (486 líneas - EL MÁS COMPLEJO)
 * [ ] 2. getMetricasTiempoReal → GetRealtimeMetricsQuery/Handler (65 líneas)
 * [ ] 3. getSystemStatus → GetSystemStatusQuery/Handler (104 líneas)
 * [ ] 4. getAlertas → GetAlertsQuery/Handler (68 líneas)
 * [ ] 5. getOcupacionPorHora → GetOccupancyByHourQuery/Handler (99 líneas)
 * [ ] 6. getOcupacionPorDia → GetOccupancyByDayQuery/Handler (132 líneas)
 * [ ] 7. getRecomendaciones → GetRecommendationsQuery/Handler (86 líneas)
 * [ ] 8. getPredicciones → GetPredictionsQuery/Handler (26 líneas - ya usa service ✅)
 * [ ] 9. getAnalisisAvanzado → GetAdvancedAnalysisQuery/Handler (68 líneas)
 * [ ] 10. getComportamientoUsuarios → GetUserBehaviorQuery/Handler (134 líneas)
 * [ ] 11. getReportesReservas → GetReservationReportsQuery/Handler (103 líneas)
 * [ ] 12. getEficienciaReservas → GetReservationEfficiencyQuery/Handler (123 líneas)
 * [ ] 13. exportarDatos → ExportDataQuery/Handler (168 líneas)
 * [ ] 14. descargarReporte → DownloadReportQuery/Handler (18 líneas)
 * [x] 15. getConfiguracionReportes → ✅ USA HANDLER CQRS (16 líneas)
 * [x] 16. actualizarConfiguracionReportes → ✅ USA HANDLER CQRS (91 líneas)
 * [ ] 17. getKPIsByPeriod → GetKPIsByPeriodQuery/Handler (76 líneas)
 * [ ] 18. marcarAlertaComoResuelta → MarkAlertAsResolvedCommand/Handler (36 líneas)
 * [ ] 19. getComparacionPeriodos → GetPeriodsComparisonQuery/Handler (93 líneas)
 * [x] 20. getAvailableDateRange → ✅ HANDLER CREADO (pendiente integración) (18 líneas)
 * [ ] 21. _calcularOcupacionTiempoReal → Refactorizar en repo (51 líneas - PRIVADO)
 * 
 * PROGRESO: 3/21 métodos refactorizados (14%)
 * 
 * ESTIMACIÓN DE REFACTORIZACIÓN COMPLETA:
 * - Tiempo estimado: 20-30 horas de desarrollo
 * - Métodos críticos (>100 líneas): 6 métodos
 * - Métodos simples (<50 líneas): 7 métodos
 * - Reducción de líneas esperada: 2,206 → ~200 líneas (90% reducción)
 * 
 * NOTA: Este controller debe ser progresivamente migrado a CQRS.
 *       Por ahora se mantiene funcional pero marcado como LEGACY.
 * 
 * @deprecated Este controller viola Clean Architecture.
 *             Úsalo solo para mantener compatibilidad.
 *             Para nuevas features, usa Queries/Commands CQRS.
 */
class ReportController {
  constructor() {
    // Inicializar repositorio y handlers para configuración
    this.reportConfigurationRepository = new ReportConfigurationRepository();
    this.getReportConfigurationHandler = new GetReportConfigurationHandler(this.reportConfigurationRepository);
    this.updateReportConfigurationHandler = new UpdateReportConfigurationHandler(this.reportConfigurationRepository);
    
    // Inicializar repositories
    this.userRepository = new UserRepository();
    this.roleRepository = new RoleRepository();
    this.systemAlertRepository = new SystemAlertRepository();
    this.reservationRepository = new ReservationRepository();
    this.parkingCellRepository = new ParkingCellRepository();
    this.historicalRecordRepository = new HistoricalRecordRepository();
    this.dailyStatsRepository = new DailyStatsRepository();
    
    // Inicializar handlers CQRS
    this.exportUsersDataHandler = new ExportUsersDataHandler(this.userRepository, this.roleRepository);
    this.downloadReportHandler = new DownloadReportHandler(null); // null hasta que exista reportRepository
    this.getPredictionsHandler = new GetPredictionsHandler(predictionService);
    this.markAlertAsResolvedHandler = new MarkAlertAsResolvedHandler(this.systemAlertRepository);
    this.getRealtimeMetricsHandler = new GetRealtimeMetricsHandler(
      this.parkingCellRepository,
      this.userRepository,
      this.historicalRecordRepository
    );
    this.getAlertsHandler = new GetAlertsHandler(this.systemAlertRepository);
    this.getAdvancedAnalysisHandler = new GetAdvancedAnalysisHandler(this.parkingCellRepository);
    this.getKPIsByPeriodHandler = new GetKPIsByPeriodHandler(
      this.parkingCellRepository,
      this.userRepository,
      this.historicalRecordRepository
    );
    this.getUserBehaviorHandler = new GetUserBehaviorHandler(
      this.userRepository,
      this.historicalRecordRepository,
      this.dailyStatsRepository,
      this.parkingCellRepository
    );
    this.getPeriodComparisonHandler = new GetPeriodComparisonHandler(
      this.historicalRecordRepository,
      this.userRepository
    );
    this.getOccupancyByHourHandler = new GetOccupancyByHourHandler(
      this.parkingCellRepository,
      this.reservationRepository,
      this.dailyStatsRepository
    );
    this.getKPIsHandler = new GetKPIsHandler(
      this.dailyStatsRepository,
      this.parkingCellRepository,
      this.reservationRepository,
      this.userRepository
    );
    this.getOccupancyByDayHandler = new GetOccupancyByDayHandler(
      this.dailyStatsRepository,
      this.parkingCellRepository,
      this.reservationRepository
    );
    this.getSystemStatusHandler = new GetSystemStatusHandler(
      this.parkingCellRepository
    );
    this.getRecommendationsHandler = new GetRecommendationsHandler(
      this.parkingCellRepository,
      this.userRepository
    );
    this.getAvailableDateRangeHandler = new GetAvailableDateRangeHandler(
      this.dailyStatsRepository
    );
    this.getReservationReportsHandler = new GetReservationReportsHandler(
      this.reservationRepository
    );
    this.getReservationEfficiencyHandler = new GetReservationEfficiencyHandler(
      this.reservationRepository,
      this.parkingCellRepository
    );
    this.exportDataHandler = new ExportDataHandler(
      this.parkingCellRepository,
      this.reservationRepository,
      this.userRepository,
      this.exportUsersDataHandler
    );
    
    this.realtimeEvents = null;
  }

  // Inyectar realtimeEvents después de la instanciación
  setRealtimeEvents(realtimeEvents) {
    this.realtimeEvents = realtimeEvents;
    logger.info('✅ RealtimeEvents inyectado en ReportController');
  }

  // KPIs y Dashboard (Optimizado con Tabla de Histórico)
  /**
   * Obtener rango de fechas disponibles
   * ✅ MIGRADO A CQRS
   */
  async getAvailableDateRange(req, res) {
    try {
      // Usar handler CQRS
      const query = new GetAvailableDateRangeQuery();
      const availableRange = await this.getAvailableDateRangeHandler.handle(query);
      
      res.status(200).json({
        success: true,
        data: availableRange,
        message: availableRange.hasData 
          ? 'Rango de fechas disponible' 
          : 'No hay datos históricos disponibles. Solo se puede consultar el día actual.'
      });
    } catch (error) {
      logger.error('Error obteniendo rango de fechas:', error);
      this.handleUnexpectedError(error, res);
    }
  }

  /**
   * Obtener KPIs del sistema
   * ✅ MIGRADO A CQRS
   */
  async getKPIs(req, res) {
    try {
      const { fechaInicio, fechaFin } = req.query;
      
      // Usar handler CQRS
      const query = new GetKPIsQuery({ fechaInicio, fechaFin });
      const resultado = await this.getKPIsHandler.handle(query);
      
      res.status(200).json({
        success: true,
        data: resultado.kpis,
        message: 'KPIs obtenidos exitosamente',
        meta: resultado.meta
      });
    } catch (error) {
      logger.error('Error obteniendo KPIs:', error);
      this.handleUnexpectedError(error, res);
    }
  }

  // Métricas en Tiempo Real
  async getMetricasTiempoReal(req, res) {
    try {
      // Usar handler CQRS
      const query = new GetRealtimeMetricsQuery();
      const metricas = await this.getRealtimeMetricsHandler.handle(query);
      
      res.status(200).json({
        success: true,
        data: metricas,
        message: 'Métricas en tiempo real obtenidas exitosamente'
      });
    } catch (error) {
      logger.error('Error obteniendo métricas en tiempo real:', error);
      this.handleUnexpectedError(error, res);
    }
  }

  // Estado del Sistema
  /**
   * Estado del Sistema
   * ✅ MIGRADO A CQRS
   */
  async getSystemStatus(req, res) {
    try {
      // Usar handler CQRS
      const query = new GetSystemStatusQuery();
      const systemStatus = await this.getSystemStatusHandler.handle(query);
      
      res.status(200).json({
        success: true,
        data: systemStatus,
        message: 'Estado del sistema obtenido exitosamente'
      });
    } catch (error) {
      logger.error('Error obteniendo estado del sistema:', error);
      this.handleUnexpectedError(error, res);
    }
  }

  // Alertas
  async getAlertas(req, res) {
    try {
      // Usar handler CQRS
      const query = new GetAlertsQuery({ limit: 20 });
      const alertas = await this.getAlertsHandler.handle(query);
      
      res.status(200).json({
        success: true,
        data: alertas,
        message: 'Alertas obtenidas exitosamente'
      });
    } catch (error) {
      logger.error('Error obteniendo alertas:', error);
      this.handleUnexpectedError(error, res);
    }
  }

  // Ocupación por Hora (Optimizado con Histórico)
  async getOcupacionPorHora(req, res) {
    try {
      const { fecha } = req.query;
      
      // Usar handler CQRS
      const query = new GetOccupancyByHourQuery({ fecha });
      const datosOcupacion = await this.getOccupancyByHourHandler.handle(query);
      
      res.status(200).json({
        success: true,
        data: datosOcupacion,
        message: 'Ocupación por hora obtenida exitosamente'
      });
    } catch (error) {
      logger.error('Error obteniendo ocupación por hora:', error);
      this.handleUnexpectedError(error, res);
    }
  }

  /**
   * Ocupación por Día (Optimizado con Histórico)
   * ✅ MIGRADO A CQRS
   */
  async getOcupacionPorDia(req, res) {
    try {
      const { inicio, fin } = req.query;
      
      // Usar handler CQRS
      const query = new GetOccupancyByDayQuery({ inicio, fin });
      const datosOcupacion = await this.getOccupancyByDayHandler.handle(query);
      
      res.status(200).json({
        success: true,
        data: datosOcupacion,
        message: 'Ocupación por día obtenida exitosamente'
      });
    } catch (error) {
      logger.error('Error obteniendo ocupación por día:', error);
      this.handleUnexpectedError(error, res);
    }
  }

  /**
   * Análisis Avanzado - Recomendaciones
   * ✅ MIGRADO A CQRS
   */
  async getRecomendaciones(req, res) {
    try {
      // Usar handler CQRS
      const query = new GetRecommendationsQuery();
      const recomendaciones = await this.getRecommendationsHandler.handle(query);
      
      res.status(200).json({
        success: true,
        data: recomendaciones,
        message: 'Recomendaciones generadas desde reglas configurables'
      });
    } catch (error) {
      logger.error('Error obteniendo recomendaciones:', error);
      this.handleUnexpectedError(error, res);
    }
  }

  // Análisis Avanzado - Predicciones (con ARIMA ML)
  async getPredicciones(req, res) {
    try {
      const { dias = 7 } = req.query;
      
      // Usar handler CQRS
      const query = new GetPredictionsQuery({ dias });
      const predicciones = await this.getPredictionsHandler.handle(query);
      
      res.status(200).json({
        success: true,
        data: predicciones,
        message: 'Predicciones obtenidas exitosamente'
      });
    } catch (error) {
      logger.error('Error obteniendo predicciones:', error);
      this.handleUnexpectedError(error, res);
    }
  }

  // Análisis Avanzado - Completo
  async getAnalisisAvanzado(req, res) {
    try {
      // Usar handler CQRS
      const query = new GetAdvancedAnalysisQuery();
      const analisis = await this.getAdvancedAnalysisHandler.handle(query);
      
      res.status(200).json({
        success: true,
        data: analisis,
        message: 'Análisis avanzado obtenido exitosamente'
      });
    } catch (error) {
      logger.error('Error obteniendo análisis avanzado:', error);
      this.handleUnexpectedError(error, res);
    }
  }

  // ELIMINADO: getReportesUsuarios - Ya no se usa (refactorizado a "Análisis de Comportamiento")
  // La lista de usuarios ahora está en /usuarios (módulo principal)
  // Solo se mantiene getComportamientoUsuarios() para análisis conductual

  // Comportamiento de Usuarios
  // Comportamiento de Usuarios (OPTIMIZADO con DailyStats)
  async getComportamientoUsuarios(req, res) {
    try {
      const { fechaInicio, fechaFin } = req.query;
      
      // Usar handler CQRS
      const query = new GetUserBehaviorQuery({ fechaInicio, fechaFin });
      const comportamiento = await this.getUserBehaviorHandler.handle(query);
      
      res.status(200).json({
        success: true,
        data: comportamiento,
        message: 'Comportamiento de usuarios obtenido exitosamente'
      });
    } catch (error) {
      logger.error('Error obteniendo comportamiento de usuarios:', error);
      this.handleUnexpectedError(error, res);
    }
  }



  // Reportes de Reservas
  /**
   * Reportes de Reservas
   * ✅ MIGRADO A CQRS
   */
  async getReportesReservas(req, res) {
    try {
      const { fechaInicio, fechaFin } = req.query;
      
      // Usar handler CQRS
      const query = new GetReservationReportsQuery({ fechaInicio, fechaFin });
      const reporte = await this.getReservationReportsHandler.handle(query);
      
      res.status(200).json({
        success: true,
        data: reporte,
        message: 'Reportes de reservas obtenidos exitosamente'
      });
    } catch (error) {
      logger.error('Error obteniendo reportes de reservas:', error);
      this.handleUnexpectedError(error, res);
    }
  }

  /**
   * Eficiencia de Reservas
   * ✅ MIGRADO A CQRS
   */
  async getEficienciaReservas(req, res) {
    try {
      const { fechaInicio, fechaFin } = req.query;
      
      // Usar handler CQRS
      const query = new GetReservationEfficiencyQuery({ fechaInicio, fechaFin });
      const eficiencia = await this.getReservationEfficiencyHandler.handle(query);
      
      res.status(200).json({
        success: true,
        data: eficiencia,
        message: 'Eficiencia de reservas obtenida exitosamente'
      });
    } catch (error) {
      logger.error('Error obteniendo eficiencia de reservas:', error);
      this.handleUnexpectedError(error, res);
    }
  }

  /**
   * Exportación de Datos
   * ✅ MIGRADO A CQRS
   */
  async exportarDatos(req, res) {
    try {
      const { formato, tipo, filtros } = req.body;
      
      // Usar handler CQRS
      const command = new ExportDataCommand({ formato, tipo, filtros });
      const result = await this.exportDataHandler.handle(command);
      
      // Auditar exportación
      try {
        await auditService.log({
          action: 'REPORT_EXPORTED',
          module: 'REPORTS',
          userId: req.user?._id || req.user?.id,
          userEmail: req.user?.email,
          details: {
            tipo,
            formato,
            registros: result.registros,
            filtros: filtros || 'ninguno'
          },
          ip: req.ip || req.connection?.remoteAddress,
          userAgent: req.get('user-agent'),
          method: req.method,
          endpoint: req.originalUrl,
          success: true
        });
      } catch (auditError) {
        logger.error('Error registrando auditoría de exportación:', auditError);
      }
      
      // Enviar archivo
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${result.filename}-${Date.now()}.csv"`);
      res.status(200).send('\uFEFF' + result.csvContent); // BOM para UTF-8
      
    } catch (error) {
      logger.error('Error exportando datos:', error);
      
      // Auditar error
      try {
        await auditService.log({
          action: 'REPORT_EXPORTED',
          module: 'REPORTS',
          userId: req.user?._id || req.user?.id,
          userEmail: req.user?.email,
          details: {
            tipo: req.body?.tipo,
            formato: req.body?.formato,
            error: error.message
          },
          ip: req.ip || req.connection?.remoteAddress,
          userAgent: req.get('user-agent'),
          method: req.method,
          endpoint: req.originalUrl,
          success: false
        });
      } catch (auditError) {
        logger.error('Error registrando auditoría de error:', auditError);
      }
      
      this.handleUnexpectedError(error, res);
    }
  }

  async descargarReporte(req, res) {
    try {
      const { id } = req.params;
      
      // Usar handler CQRS
      const query = new DownloadReportQuery(id);
      await this.downloadReportHandler.handle(query);
      
      // Si llegamos aquí, el reporte existe (no implementado aún)
      res.status(200).json({
        success: true,
        message: 'Reporte descargado exitosamente'
      });
      
    } catch (error) {
      logger.error('Error descargando reporte:', error);
      
      // Si es "no encontrado", retornar 404
      if (error.message.includes('no encontrado')) {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }
      
      this.handleUnexpectedError(error, res);
    }
  }

  /**
   * Obtener la configuración de reportes
   */
  async getConfiguracionReportes(req, res) {
    try {
      logger.info('Obteniendo configuración de reportes');
      
      // Obtener configuración desde la base de datos
      const configuracion = await this.getReportConfigurationHandler.execute();
      
      res.json({
        success: true,
        data: configuracion
      });
      
    } catch (error) {
      logger.error('Error obteniendo configuración:', error);
      this.handleUnexpectedError(error, res);
    }
  }

  /**
   * Actualizar la configuración de reportes
   */
  async actualizarConfiguracionReportes(req, res) {
    try {
      logger.info('Actualizando configuración de reportes');
      
      const configData = req.body;
      const userId = req.user?._id || req.user?.id; // ID del usuario autenticado
      
      // Obtener configuración anterior para auditoría
      let oldConfig = null;
      try {
        oldConfig = await this.getReportConfigurationHandler.execute();
      } catch (e) {
        logger.warn('No se pudo obtener configuración anterior para auditoría');
      }
      
      // Actualizar configuración en la base de datos
      const configuracionActualizada = await this.updateReportConfigurationHandler.execute(
        configData,
        userId
      );
      
      logger.info('Configuración actualizada exitosamente');
      
      // Auditar cambio de configuración
      try {
        await auditService.log({
          action: 'REPORT_CONFIG_UPDATED',
          module: 'REPORTS',
          userId: req.user?._id || req.user?.id,
          userEmail: req.user?.email,
          oldData: oldConfig,
          newData: configuracionActualizada,
          details: {
            cambios: Object.keys(configData)
          },
          ip: req.ip || req.connection?.remoteAddress,
          userAgent: req.get('user-agent'),
          method: req.method,
          endpoint: req.originalUrl,
          success: true
        });
      } catch (auditError) {
        logger.error('Error registrando auditoría de configuración:', auditError);
      }
      
      // Emitir evento WebSocket
      if (this.realtimeEvents) {
        this.realtimeEvents.emitReportConfigUpdated(configuracionActualizada);
      }
      
      res.json({
        success: true,
        data: configuracionActualizada,
        message: 'Configuración guardada exitosamente en la base de datos'
      });
      
    } catch (error) {
      logger.error('Error actualizando configuración:', error);
      
      // Auditar error
      try {
        await auditService.log({
          action: 'REPORT_CONFIG_UPDATED',
          module: 'REPORTS',
          userId: req.user?._id || req.user?.id,
          userEmail: req.user?.email,
          details: {
            cambiosIntentados: Object.keys(req.body || {}),
            error: error.message
          },
          ip: req.ip || req.connection?.remoteAddress,
          userAgent: req.get('user-agent'),
          method: req.method,
          endpoint: req.originalUrl,
          success: false
        });
      } catch (auditError) {
        logger.error('Error registrando auditoría de error:', auditError);
      }
      
      // Si es un error de validación, retornar 400
      if (error.message.includes('inválido') || error.message.includes('debe')) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }
      
      this.handleUnexpectedError(error, res);
    }
  }

  /**
   * Obtener KPIs por período específico
   */
  async getKPIsByPeriod(req, res) {
    try {
      const { period = 'day' } = req.query;
      
      // Usar handler CQRS
      const query = new GetKPIsByPeriodQuery({ period });
      const kpis = await this.getKPIsByPeriodHandler.handle(query);
      
      res.status(200).json({
        success: true,
        data: kpis,
        message: 'KPIs por período obtenidos exitosamente'
      });
    } catch (error) {
      logger.error('Error obteniendo KPIs por período:', error);
      this.handleUnexpectedError(error, res);
    }
  }

  /**
   * Marcar alerta como resuelta
   */
  async marcarAlertaComoResuelta(req, res) {
    try {
      const { id } = req.params;
      
      // Usar handler CQRS
      const command = new MarkAlertAsResolvedCommand(id);
      const alerta = await this.markAlertAsResolvedHandler.handle(command);
      
      res.status(200).json({
        success: true,
        message: `Alerta marcada como resuelta exitosamente`,
        data: alerta
      });
    } catch (error) {
      logger.error('Error marcando alerta como resuelta:', error);
      
      // Si es "no encontrada", retornar 404
      if (error.message.includes('no encontrada')) {
        return res.status(404).json({
          success: false,
          message: 'Alerta no encontrada'
        });
      }
      
      this.handleUnexpectedError(error, res);
    }
  }

  /**
   * Comparación de períodos
   */
  async getComparacionPeriodos(req, res) {
    try {
      const { periodo1 = 'today', periodo2 = 'yesterday' } = req.query;
      
      // Usar handler CQRS
      const query = new GetPeriodComparisonQuery({ periodo1, periodo2 });
      const comparacion = await this.getPeriodComparisonHandler.handle(query);
      
      res.status(200).json({
        success: true,
        data: comparacion,
        message: 'Comparación de períodos obtenida exitosamente'
      });
    } catch (error) {
      logger.error('Error obteniendo comparación de períodos:', error);
      this.handleUnexpectedError(error, res);
    }
  }

  /**
   * Método auxiliar para calcular ocupación en tiempo real día por día
   * @private
   * @deprecated Usar reservationRepository.calculateOccupancyByDay()
   */
  async _calcularOcupacionTiempoReal(fechaInicio, fechaFin, celdas, totalCeldas, hoy, datosOcupacion) {
    // ✅ Delegar al repository
    const datos = await this.reservationRepository.calculateOccupancyByDay(
      fechaInicio,
      fechaFin,
      celdas,
      totalCeldas,
      hoy
    );
    
    // Agregar datos al array de salida
    datosOcupacion.push(...datos);
  }

  // Manejo de errores
  handleUnexpectedError(error, res) {
    logger.error('Error inesperado en ReportController:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      message: 'Ha ocurrido un error inesperado'
    });
  }
}

module.exports = new ReportController();
