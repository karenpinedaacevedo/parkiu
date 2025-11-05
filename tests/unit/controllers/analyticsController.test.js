const AnalyticsController = require('../../../src/adapters/controllers/analyticsController');

jest.mock('../../../src/core/utils/logger', () => ({
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn()
}));

// Set NODE_ENV to development for tests
process.env.NODE_ENV = 'development';

describe('AnalyticsController', () => {
  let controller;
  let mockGetKPIsHandler;
  let mockGetRealtimeMetricsHandler;
  let mockGetOccupancyByHourHandler;
  let mockGetOccupancyByDayHandler;
  let mockGetAdvancedAnalysisHandler;
  let mockGetUserBehaviorHandler;
  let mockGetPeriodComparisonHandler;
  let mockGetSystemStatusHandler;
  let mockGetReservationReportsHandler;
  let mockGetReservationEfficiencyHandler;
  let mockExportDataHandler;
  let mockGetAvailableDateRangeHandler;
  let mockGetAlertsHandler;
  let mockGetRecommendationsHandler;
  let mockGetKPIsByPeriodHandler;
  let mockReq;
  let mockRes;

  beforeEach(() => {
    mockGetKPIsHandler = { handle: jest.fn() };
    mockGetRealtimeMetricsHandler = { handle: jest.fn() };
    mockGetOccupancyByHourHandler = { handle: jest.fn() };
    mockGetOccupancyByDayHandler = { handle: jest.fn() };
    mockGetAdvancedAnalysisHandler = { handle: jest.fn() };
    mockGetUserBehaviorHandler = { handle: jest.fn() };
    mockGetPeriodComparisonHandler = { handle: jest.fn() };
    mockGetSystemStatusHandler = { handle: jest.fn() };
    mockGetReservationReportsHandler = { handle: jest.fn() };
    mockGetReservationEfficiencyHandler = { handle: jest.fn() };
    mockExportDataHandler = { handle: jest.fn() };
    mockGetAvailableDateRangeHandler = { handle: jest.fn() };

    controller = new AnalyticsController(
      mockGetKPIsHandler,
      mockGetRealtimeMetricsHandler,
      mockGetOccupancyByHourHandler,
      mockGetOccupancyByDayHandler,
      mockGetAdvancedAnalysisHandler,
      mockGetUserBehaviorHandler,
      mockGetPeriodComparisonHandler,
      mockGetSystemStatusHandler,
      mockGetAvailableDateRangeHandler,  // ← Corregido el orden
      mockGetReservationReportsHandler,
      mockGetReservationEfficiencyHandler,
      mockExportDataHandler
    );

    mockReq = {
      params: {},
      body: {},
      query: {},
      user: {
        id: 'user123',
        username: 'testuser',
        email: 'test@example.com'
      },
      ip: '127.0.0.1',
      method: 'GET',
      path: '/api/analytics',
      connection: { remoteAddress: '127.0.0.1' },
      get: jest.fn((header) => {
        if (header === 'user-agent') return 'jest-test';
        return null;
      })
    };
    
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      download: jest.fn().mockReturnThis()
    };

    jest.clearAllMocks();
  });

  describe('getKPIs', () => {
    it('should return KPIs successfully', async () => {
      const mockResult = {
        data: {
          totalCells: 100,
          availableCells: 45,
          occupancyRate: 55.0,
          totalReservations: 1500,
          activeUsers: 250
        },
        meta: {
          lastUpdated: new Date().toISOString()
        }
      };

      mockGetKPIsHandler.handle.mockResolvedValue(mockResult);

      await controller.getKPIs(mockReq, mockRes);

      expect(mockGetKPIsHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockResult.data,
        meta: mockResult.meta,
        message: 'KPIs obtenidos exitosamente'
      });
    });

    it('should handle errors', async () => {
      mockGetKPIsHandler.handle.mockRejectedValue(new Error('Database error'));

      await controller.getKPIs(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error interno del servidor',
        error: 'Database error'
      });
    });
  });

  describe('getRealtimeMetrics', () => {
    it('should return realtime metrics successfully', async () => {
      const mockMetrics = {
        currentOccupancy: 55,
        activeReservations: 42,
        availableCells: 45
      };

      mockGetRealtimeMetricsHandler.handle.mockResolvedValue(mockMetrics);

      await controller.getRealtimeMetrics(mockReq, mockRes);

      expect(mockGetRealtimeMetricsHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockMetrics,
        timestamp: expect.any(String)
      });
    });

    it('should handle errors', async () => {
      mockGetRealtimeMetricsHandler.handle.mockRejectedValue(new Error('Connection error'));

      await controller.getRealtimeMetrics(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error interno del servidor',
        error: 'Connection error'
      });
    });
  });

  describe('getAvailableDateRange', () => {
    it('should return available date range successfully', async () => {
      const mockDateRange = {
        minDate: '2025-01-01',
        maxDate: '2025-11-04',
        totalDays: 308
      };

      mockGetAvailableDateRangeHandler.handle.mockResolvedValue(mockDateRange);

      await controller.getAvailableDateRange(mockReq, mockRes);

      expect(mockGetAvailableDateRangeHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockDateRange
      });
    });

    it('should handle errors', async () => {
      mockGetAvailableDateRangeHandler.handle.mockRejectedValue(new Error('No data available'));

      await controller.getAvailableDateRange(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error interno del servidor',
        error: 'No data available'
      });
    });
  });

  describe('getOccupancyByHour', () => {
    it('should return occupancy by hour with date range', async () => {
      mockReq.query = {
        fechaInicio: '2025-11-01',
        fechaFin: '2025-11-04'
      };

      const mockOccupancy = [
        { hour: 8, occupancy: 45.5, totalCells: 100 },
        { hour: 9, occupancy: 67.2, totalCells: 100 }
      ];

      mockGetOccupancyByHourHandler.handle.mockResolvedValue(mockOccupancy);

      await controller.getOccupancyByHour(mockReq, mockRes);

      expect(mockGetOccupancyByHourHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockOccupancy
      });
    });

    it('should handle errors', async () => {
      mockReq.query = {
        fechaInicio: '2025-11-01',
        fechaFin: '2025-11-04'
      };

      mockGetOccupancyByHourHandler.handle.mockRejectedValue(new Error('Query error'));

      await controller.getOccupancyByHour(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error interno del servidor',
        error: 'Query error'
      });
    });
  });

  describe('getOccupancyByDay', () => {
    it('should return occupancy by day', async () => {
      mockReq.query = {
        fechaInicio: '2025-11-01',
        fechaFin: '2025-11-04'
      };

      const mockOccupancy = [
        { date: '2025-11-01', occupancy: 52.3, reservations: 45 },
        { date: '2025-11-02', occupancy: 61.7, reservations: 53 }
      ];

      mockGetOccupancyByDayHandler.handle.mockResolvedValue(mockOccupancy);

      await controller.getOccupancyByDay(mockReq, mockRes);

      expect(mockGetOccupancyByDayHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockOccupancy
      });
    });

    it('should handle errors', async () => {
      mockReq.query = {
        fechaInicio: '2025-11-01',
        fechaFin: '2025-11-04'
      };

      mockGetOccupancyByDayHandler.handle.mockRejectedValue(new Error('Database error'));

      await controller.getOccupancyByDay(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error interno del servidor',
        error: 'Database error'
      });
    });
  });

  describe('getAdvancedAnalysis', () => {
    it('should return advanced analysis successfully', async () => {
      const mockAnalysis = {
        peakHours: [9, 10, 14, 15],
        lowHours: [2, 3, 4, 5],
        averageOccupancy: 58.5,
        trends: 'increasing'
      };

      mockGetAdvancedAnalysisHandler.handle.mockResolvedValue(mockAnalysis);

      await controller.getAdvancedAnalysis(mockReq, mockRes);

      expect(mockGetAdvancedAnalysisHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockAnalysis
      });
    });

    it('should handle errors', async () => {
      mockGetAdvancedAnalysisHandler.handle.mockRejectedValue(new Error('Analysis error'));

      await controller.getAdvancedAnalysis(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error interno del servidor',
        error: 'Analysis error'
      });
    });
  });

  describe('getUserBehavior', () => {
    it('should return user behavior analytics', async () => {
      const mockBehavior = {
        mostActiveUsers: [{ id: '1', reservations: 45 }],
        averageReservationsPerUser: 12.5,
        usersByRole: { ADMIN: 5, OPERATOR: 50 }
      };

      mockGetUserBehaviorHandler.handle.mockResolvedValue(mockBehavior);

      await controller.getUserBehavior(mockReq, mockRes);

      expect(mockGetUserBehaviorHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockBehavior
      });
    });

    it('should handle errors', async () => {
      mockGetUserBehaviorHandler.handle.mockRejectedValue(new Error('Behavior analysis failed'));

      await controller.getUserBehavior(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error interno del servidor',
        error: 'Behavior analysis failed'
      });
    });
  });

  describe('getPeriodComparison', () => {
    it('should return period comparison', async () => {
      mockReq.query = {
        periodo1Inicio: '2025-10-01',
        periodo1Fin: '2025-10-31',
        periodo2Inicio: '2025-11-01',
        periodo2Fin: '2025-11-04'
      };

      const mockComparison = {
        periodo1: { occupancy: 52.3, reservations: 450 },
        periodo2: { occupancy: 61.7, reservations: 180 },
        difference: { occupancy: 9.4, reservations: -270 }
      };

      mockGetPeriodComparisonHandler.handle.mockResolvedValue(mockComparison);

      await controller.getPeriodComparison(mockReq, mockRes);

      expect(mockGetPeriodComparisonHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockComparison
      });
    });

    it('should handle errors', async () => {
      mockReq.query = {
        periodo1Inicio: '2025-10-01',
        periodo1Fin: '2025-10-31',
        periodo2Inicio: '2025-11-01',
        periodo2Fin: '2025-11-04'
      };

      mockGetPeriodComparisonHandler.handle.mockRejectedValue(new Error('Comparison error'));

      await controller.getPeriodComparison(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error interno del servidor',
        error: 'Comparison error'
      });
    });
  });

  describe('getSystemStatus', () => {
    it('should return system status', async () => {
      const mockStatus = {
        totalCells: 100,
        activeCells: 95,
        inactiveCells: 5,
        systemHealth: 'good'
      };

      mockGetSystemStatusHandler.handle.mockResolvedValue(mockStatus);

      await controller.getSystemStatus(mockReq, mockRes);

      expect(mockGetSystemStatusHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockStatus
      });
    });

    it('should handle errors', async () => {
      mockGetSystemStatusHandler.handle.mockRejectedValue(new Error('Status check failed'));

      await controller.getSystemStatus(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error interno del servidor',
        error: 'Status check failed'
      });
    });
  });

  describe('getReservationReports', () => {
    it('should return reservation reports', async () => {
      mockReq.query = {
        fechaInicio: '2025-11-01',
        fechaFin: '2025-11-04',
        estado: 'completed'
      };

      const mockReports = {
        totalReservations: 1500,
        completedReservations: 1350,
        cancelledReservations: 150,
        cancellationRate: 10.0
      };

      mockGetReservationReportsHandler.handle.mockResolvedValue(mockReports);

      await controller.getReservationReports(mockReq, mockRes);

      expect(mockGetReservationReportsHandler.handle).toHaveBeenCalledWith({
        fechaInicio: '2025-11-01',
        fechaFin: '2025-11-04',
        estado: 'completed'
      });
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockReports
      });
    });

    it('should handle errors', async () => {
      mockReq.query = {
        fechaInicio: '2025-11-01',
        fechaFin: '2025-11-04'
      };

      mockGetReservationReportsHandler.handle.mockRejectedValue(new Error('Report generation failed'));

      await controller.getReservationReports(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error interno del servidor',
        error: 'Report generation failed'
      });
    });
  });

  describe('getReservationEfficiency', () => {
    it('should return reservation efficiency metrics', async () => {
      mockReq.query = {
        fechaInicio: '2025-11-01',
        fechaFin: '2025-11-04'
      };

      const mockEfficiency = {
        utilizationRate: 85.5,
        averageDuration: 2.5,
        noShowRate: 5.2
      };

      mockGetReservationEfficiencyHandler.handle.mockResolvedValue(mockEfficiency);

      await controller.getReservationEfficiency(mockReq, mockRes);

      expect(mockGetReservationEfficiencyHandler.handle).toHaveBeenCalledWith({
        fechaInicio: '2025-11-01',
        fechaFin: '2025-11-04'
      });
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockEfficiency
      });
    });

    it('should handle errors', async () => {
      mockReq.query = {
        fechaInicio: '2025-11-01',
        fechaFin: '2025-11-04'
      };

      mockGetReservationEfficiencyHandler.handle.mockRejectedValue(new Error('Efficiency calculation failed'));

      await controller.getReservationEfficiency(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error interno del servidor',
        error: 'Efficiency calculation failed'
      });
    });
  });

  describe('exportData', () => {
    it('should export data successfully', async () => {
      mockReq.body = {
        tipo: 'usuarios',
        formato: 'csv',
        fechaInicio: '2025-11-01',
        fechaFin: '2025-11-04',
        filtros: { role: 'OPERATOR' }
      };

      const mockExportResult = {
        downloadUrl: '/api/analytics/export/12345',
        filename: 'usuarios-2025-11-02.csv',
        expiresAt: new Date('2025-11-05').toISOString()
      };

      mockExportDataHandler.handle.mockResolvedValue(mockExportResult);

      await controller.exportData(mockReq, mockRes);

      expect(mockExportDataHandler.handle).toHaveBeenCalledWith({
        tipo: 'usuarios',
        formato: 'csv',
        fechaInicio: '2025-11-01',
        fechaFin: '2025-11-04',
        filtros: { role: 'OPERATOR' }
      });
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: {
          downloadUrl: mockExportResult.downloadUrl,
          filename: mockExportResult.filename,
          expiresAt: mockExportResult.expiresAt
        },
        message: 'Datos exportados exitosamente'
      });
    });

    it('should handle errors', async () => {
      mockReq.body = {
        tipo: 'usuarios',
        formato: 'csv',
        filtros: {}
      };

      mockExportDataHandler.handle.mockRejectedValue(new Error('Export failed'));

      await controller.exportData(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error interno del servidor',
        error: 'Export failed'
      });
    });
  });

  describe('downloadExport', () => {
    it('should download exported file successfully', async () => {
      mockReq.params = {
        id: '12345'
      };

      const mockExportFile = {
        buffer: Buffer.from('test data'),
        contentType: 'text/csv',
        filename: 'usuarios-2025-11-02.csv'
      };

      mockExportDataHandler.getExportFile = jest.fn().mockResolvedValue(mockExportFile);
      mockRes.setHeader = jest.fn();
      mockRes.send = jest.fn();

      await controller.downloadExport(mockReq, mockRes);

      expect(mockExportDataHandler.getExportFile).toHaveBeenCalledWith('12345');
      expect(mockRes.setHeader).toHaveBeenCalledWith('Content-Type', 'text/csv');
      expect(mockRes.setHeader).toHaveBeenCalledWith('Content-Disposition', 'attachment; filename="usuarios-2025-11-02.csv"');
      expect(mockRes.send).toHaveBeenCalledWith(mockExportFile.buffer);
    });

    it('should handle missing export file', async () => {
      mockReq.params = {
        id: '99999'
      };

      mockExportDataHandler.getExportFile = jest.fn().mockResolvedValue(null);

      await controller.downloadExport(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Archivo de exportación no encontrado o expirado'
      });
    });
  });
});
