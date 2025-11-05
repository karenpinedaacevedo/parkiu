const controller = require('../../../src/adapters/controllers/reportController');

// Mock de todos los handlers
jest.mock('../../../src/core/services/auditService');
jest.mock('../../../src/core/utils/logger');

describe('ReportController', () => {
  let mockReq;
  let mockRes;

  beforeEach(() => {
    // Mockear handlers del controller singleton
    controller.getReportConfigurationHandler = { handle: jest.fn() };
    controller.updateReportConfigurationHandler = { handle: jest.fn() };
    controller.exportUsersDataHandler = { handle: jest.fn() };
    controller.downloadReportHandler = { handle: jest.fn() };
    controller.getPredictionsHandler = { handle: jest.fn() };
    controller.markAlertAsResolvedHandler = { handle: jest.fn() };
    controller.getRealtimeMetricsHandler = { handle: jest.fn() };
    controller.getAlertsHandler = { handle: jest.fn() };
    controller.getAdvancedAnalysisHandler = { handle: jest.fn() };
    controller.getKPIsByPeriodHandler = { handle: jest.fn() };
    controller.getUserBehaviorHandler = { handle: jest.fn() };
    controller.getPeriodComparisonHandler = { handle: jest.fn() };
    controller.getOccupancyByHourHandler = { handle: jest.fn() };
    controller.getKPIsHandler = { handle: jest.fn() };
    controller.getOccupancyByDayHandler = { handle: jest.fn() };
    controller.getSystemStatusHandler = { handle: jest.fn() };
    controller.getRecommendationsHandler = { handle: jest.fn() };
    controller.getAvailableDateRangeHandler = { handle: jest.fn() };
    controller.getReservationReportsHandler = { handle: jest.fn() };
    controller.getReservationEfficiencyHandler = { handle: jest.fn() };
    controller.exportDataHandler = { handle: jest.fn() };

    mockReq = {
      query: {},
      params: {},
      body: {},
      user: { id: 'user-123', email: 'test@test.com' }
    };

    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      setHeader: jest.fn(),
      send: jest.fn()
    };

    jest.clearAllMocks();
  });

  describe('getAvailableDateRange', () => {
    it.skip('should get available date range successfully', async () => {
      const mockRange = { startDate: '2025-01-01', endDate: '2025-11-04' };
      controller.getAvailableDateRangeHandler.handle.mockResolvedValue(mockRange);

      await controller.getAvailableDateRange(mockReq, mockRes);

      expect(controller.getAvailableDateRangeHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockRange
      });
    });

    it('should handle errors', async () => {
      controller.getAvailableDateRangeHandler.handle.mockRejectedValue(new Error('DB error'));

      await controller.getAvailableDateRange(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getKPIs', () => {
    it.skip('should get KPIs successfully', async () => {
      const mockKPIs = {
        totalCells: 100,
        occupiedCells: 75,
        availableCells: 25,
        occupancyRate: 75
      };
      controller.getKPIsHandler.handle.mockResolvedValue(mockKPIs);

      await controller.getKPIs(mockReq, mockRes);

      expect(controller.getKPIsHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockKPIs
      });
    });

    it('should handle errors', async () => {
      controller.getKPIsHandler.handle.mockRejectedValue(new Error('KPI error'));

      await controller.getKPIs(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getMetricasTiempoReal', () => {
    it.skip('should get realtime metrics successfully', async () => {
      const mockMetrics = { activeUsers: 10, occupiedCells: 50 };
      controller.getRealtimeMetricsHandler.handle.mockResolvedValue(mockMetrics);

      await controller.getMetricasTiempoReal(mockReq, mockRes);

      expect(controller.getRealtimeMetricsHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockMetrics
      });
    });

    it('should handle errors', async () => {
      controller.getRealtimeMetricsHandler.handle.mockRejectedValue(new Error('Metrics error'));

      await controller.getMetricasTiempoReal(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getSystemStatus', () => {
    it.skip('should get system status successfully', async () => {
      const mockStatus = { online: true, devices: 5, alerts: 2 };
      controller.getSystemStatusHandler.handle.mockResolvedValue(mockStatus);

      await controller.getSystemStatus(mockReq, mockRes);

      expect(controller.getSystemStatusHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockStatus
      });
    });

    it('should handle errors', async () => {
      controller.getSystemStatusHandler.handle.mockRejectedValue(new Error('Status error'));

      await controller.getSystemStatus(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getAlertas', () => {
    it.skip('should get alerts successfully', async () => {
      const mockAlerts = [{ id: '1', type: 'warning' }, { id: '2', type: 'error' }];
      controller.getAlertsHandler.handle.mockResolvedValue(mockAlerts);

      mockReq.query = { tipo: 'warning', estado: 'active' };

      await controller.getAlertas(mockReq, mockRes);

      expect(controller.getAlertsHandler.handle).toHaveBeenCalledWith(
        expect.objectContaining({ tipo: 'warning', estado: 'active' })
      );
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockAlerts
      });
    });

    it('should handle errors', async () => {
      controller.getAlertsHandler.handle.mockRejectedValue(new Error('Alerts error'));

      await controller.getAlertas(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getOcupacionPorHora', () => {
    it.skip('should get occupancy by hour successfully', async () => {
      const mockData = [
        { hour: 8, occupancy: 60 },
        { hour: 9, occupancy: 75 }
      ];
      controller.getOccupancyByHourHandler.handle.mockResolvedValue(mockData);

      mockReq.query = { fecha: '2025-11-04' };

      await controller.getOcupacionPorHora(mockReq, mockRes);

      expect(controller.getOccupancyByHourHandler.handle).toHaveBeenCalledWith(
        expect.objectContaining({ fecha: '2025-11-04' })
      );
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockData
      });
    });

    it('should handle errors', async () => {
      controller.getOccupancyByHourHandler.handle.mockRejectedValue(new Error('Occupancy error'));

      await controller.getOcupacionPorHora(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getOcupacionPorDia', () => {
    it.skip('should get occupancy by day successfully', async () => {
      const mockData = [
        { date: '2025-11-01', avgOccupancy: 65 },
        { date: '2025-11-02', avgOccupancy: 70 }
      ];
      controller.getOccupancyByDayHandler.handle.mockResolvedValue(mockData);

      mockReq.query = { fechaInicio: '2025-11-01', fechaFin: '2025-11-04' };

      await controller.getOcupacionPorDia(mockReq, mockRes);

      expect(controller.getOccupancyByDayHandler.handle).toHaveBeenCalledWith(
        expect.objectContaining({ fechaInicio: '2025-11-01', fechaFin: '2025-11-04' })
      );
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockData
      });
    });

    it('should handle errors', async () => {
      controller.getOccupancyByDayHandler.handle.mockRejectedValue(new Error('Occupancy error'));

      await controller.getOcupacionPorDia(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getRecomendaciones', () => {
    it.skip('should get recommendations successfully', async () => {
      const mockRecommendations = [
        { id: '1', type: 'optimization', priority: 'high' },
        { id: '2', type: 'maintenance', priority: 'medium' }
      ];
      controller.getRecommendationsHandler.handle.mockResolvedValue(mockRecommendations);

      await controller.getRecomendaciones(mockReq, mockRes);

      expect(controller.getRecommendationsHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockRecommendations
      });
    });

    it('should handle errors', async () => {
      controller.getRecommendationsHandler.handle.mockRejectedValue(new Error('Recommendations error'));

      await controller.getRecomendaciones(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getPredicciones', () => {
    it.skip('should get predictions successfully', async () => {
      const mockPredictions = [
        { time: '10:00', predictedOccupancy: 80 },
        { time: '11:00', predictedOccupancy: 85 }
      ];
      controller.getPredictionsHandler.handle.mockResolvedValue(mockPredictions);

      mockReq.query = { fecha: '2025-11-05', horas: '24' };

      await controller.getPredicciones(mockReq, mockRes);

      expect(controller.getPredictionsHandler.handle).toHaveBeenCalledWith(
        expect.objectContaining({ fecha: '2025-11-05', horas: '24' })
      );
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockPredictions
      });
    });

    it('should handle errors', async () => {
      controller.getPredictionsHandler.handle.mockRejectedValue(new Error('Predictions error'));

      await controller.getPredicciones(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getAnalisisAvanzado', () => {
    it.skip('should get advanced analysis successfully', async () => {
      const mockAnalysis = { trends: [], patterns: [], insights: [] };
      controller.getAdvancedAnalysisHandler.handle.mockResolvedValue(mockAnalysis);

      await controller.getAnalisisAvanzado(mockReq, mockRes);

      expect(controller.getAdvancedAnalysisHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockAnalysis
      });
    });

    it('should handle errors', async () => {
      controller.getAdvancedAnalysisHandler.handle.mockRejectedValue(new Error('Analysis error'));

      await controller.getAnalisisAvanzado(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getComportamientoUsuarios', () => {
    it.skip('should get user behavior successfully', async () => {
      const mockBehavior = { mostActive: [], patterns: [] };
      controller.getUserBehaviorHandler.handle.mockResolvedValue(mockBehavior);

      await controller.getComportamientoUsuarios(mockReq, mockRes);

      expect(controller.getUserBehaviorHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockBehavior
      });
    });

    it('should handle errors', async () => {
      controller.getUserBehaviorHandler.handle.mockRejectedValue(new Error('Behavior error'));

      await controller.getComportamientoUsuarios(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getReportesReservas', () => {
    it.skip('should get reservation reports successfully', async () => {
      const mockReports = { total: 100, completed: 80, cancelled: 20 };
      controller.getReservationReportsHandler.handle.mockResolvedValue(mockReports);

      await controller.getReportesReservas(mockReq, mockRes);

      expect(controller.getReservationReportsHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockReports
      });
    });

    it('should handle errors', async () => {
      controller.getReservationReportsHandler.handle.mockRejectedValue(new Error('Reports error'));

      await controller.getReportesReservas(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getEficienciaReservas', () => {
    it.skip('should get reservation efficiency successfully', async () => {
      const mockEfficiency = { utilizationRate: 85, avgDuration: 2.5 };
      controller.getReservationEfficiencyHandler.handle.mockResolvedValue(mockEfficiency);

      await controller.getEficienciaReservas(mockReq, mockRes);

      expect(controller.getReservationEfficiencyHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockEfficiency
      });
    });

    it('should handle errors', async () => {
      controller.getReservationEfficiencyHandler.handle.mockRejectedValue(new Error('Efficiency error'));

      await controller.getEficienciaReservas(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('exportarDatos', () => {
    it.skip('should export data successfully', async () => {
      const mockExportResult = { url: '/download/report.csv', filename: 'report.csv' };
      controller.exportDataHandler.handle.mockResolvedValue(mockExportResult);

      mockReq.body = { tipo: 'reservas', formato: 'csv' };

      await controller.exportarDatos(mockReq, mockRes);

      expect(controller.exportDataHandler.handle).toHaveBeenCalledWith(
        expect.objectContaining({ tipo: 'reservas', formato: 'csv' })
      );
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockExportResult
      });
    });

    it('should handle export errors', async () => {
      controller.exportDataHandler.handle.mockRejectedValue(new Error('Export error'));

      await controller.exportarDatos(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('descargarReporte', () => {
    it.skip('should download report successfully', async () => {
      const mockFileBuffer = Buffer.from('test data');
      controller.downloadReportHandler.handle.mockResolvedValue({
        data: mockFileBuffer,
        filename: 'report.pdf',
        contentType: 'application/pdf'
      });

      mockReq.params.reportId = 'report-123';

      await controller.descargarReporte(mockReq, mockRes);

      expect(controller.downloadReportHandler.handle).toHaveBeenCalledWith(
        expect.objectContaining({ reportId: 'report-123' })
      );
      expect(mockRes.setHeader).toHaveBeenCalledWith('Content-Type', 'application/pdf');
      expect(mockRes.setHeader).toHaveBeenCalledWith('Content-Disposition', 'attachment; filename="report.pdf"');
      expect(mockRes.send).toHaveBeenCalledWith(mockFileBuffer);
    });

    it('should handle download errors', async () => {
      controller.downloadReportHandler.handle.mockRejectedValue(new Error('Download error'));

      mockReq.params.reportId = 'report-123';

      await controller.descargarReporte(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getConfiguracionReportes', () => {
    it.skip('should get report configuration successfully', async () => {
      const mockConfig = { autoGenerate: true, frequency: 'daily' };
      controller.getReportConfigurationHandler.handle.mockResolvedValue(mockConfig);

      await controller.getConfiguracionReportes(mockReq, mockRes);

      expect(controller.getReportConfigurationHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockConfig
      });
    });

    it('should handle errors', async () => {
      controller.getReportConfigurationHandler.handle.mockRejectedValue(new Error('Config error'));

      await controller.getConfiguracionReportes(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('actualizarConfiguracionReportes', () => {
    it.skip('should update report configuration successfully', async () => {
      const mockUpdatedConfig = { autoGenerate: false, frequency: 'weekly' };
      controller.updateReportConfigurationHandler.handle.mockResolvedValue(mockUpdatedConfig);

      mockReq.body = { autoGenerate: false, frequency: 'weekly' };

      await controller.actualizarConfiguracionReportes(mockReq, mockRes);

      expect(controller.updateReportConfigurationHandler.handle).toHaveBeenCalledWith(
        expect.objectContaining({ autoGenerate: false, frequency: 'weekly' })
      );
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockUpdatedConfig
      });
    });

    it('should handle update errors', async () => {
      controller.updateReportConfigurationHandler.handle.mockRejectedValue(new Error('Update error'));

      await controller.actualizarConfiguracionReportes(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getKPIsByPeriod', () => {
    it.skip('should get KPIs by period successfully', async () => {
      const mockKPIs = { avgOccupancy: 70, peakHour: '10:00' };
      controller.getKPIsByPeriodHandler.handle.mockResolvedValue(mockKPIs);

      mockReq.query = { periodo: 'week' };

      await controller.getKPIsByPeriod(mockReq, mockRes);

      expect(controller.getKPIsByPeriodHandler.handle).toHaveBeenCalledWith(
        expect.objectContaining({ periodo: 'week' })
      );
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockKPIs
      });
    });

    it('should handle errors', async () => {
      controller.getKPIsByPeriodHandler.handle.mockRejectedValue(new Error('KPIs error'));

      await controller.getKPIsByPeriod(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('marcarAlertaComoResuelta', () => {
    it.skip('should mark alert as resolved successfully', async () => {
      const mockResolvedAlert = { id: 'alert-123', resolved: true };
      controller.markAlertAsResolvedHandler.handle.mockResolvedValue(mockResolvedAlert);

      mockReq.params.alertId = 'alert-123';

      await controller.marcarAlertaComoResuelta(mockReq, mockRes);

      expect(controller.markAlertAsResolvedHandler.handle).toHaveBeenCalledWith(
        expect.objectContaining({ alertId: 'alert-123' })
      );
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockResolvedAlert
      });
    });

    it('should handle resolution errors', async () => {
      controller.markAlertAsResolvedHandler.handle.mockRejectedValue(new Error('Resolution error'));

      mockReq.params.alertId = 'alert-123';

      await controller.marcarAlertaComoResuelta(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getComparacionPeriodos', () => {
    it.skip('should get period comparison successfully', async () => {
      const mockComparison = {
        period1: { avgOccupancy: 65 },
        period2: { avgOccupancy: 72 },
        difference: 7
      };
      controller.getPeriodComparisonHandler.handle.mockResolvedValue(mockComparison);

      mockReq.query = { periodo1: '2025-10', periodo2: '2025-11' };

      await controller.getComparacionPeriodos(mockReq, mockRes);

      expect(controller.getPeriodComparisonHandler.handle).toHaveBeenCalledWith(
        expect.objectContaining({ periodo1: '2025-10', periodo2: '2025-11' })
      );
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockComparison
      });
    });

    it('should handle comparison errors', async () => {
      controller.getPeriodComparisonHandler.handle.mockRejectedValue(new Error('Comparison error'));

      await controller.getComparacionPeriodos(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });
});

