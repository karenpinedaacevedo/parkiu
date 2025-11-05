const AuditController = require('../../../src/adapters/controllers/auditController');
const GetAuditLogsQuery = require('../../../src/core/services/features/audit/queries/getAuditLogs/getAuditLogsQuery');
const GetAuditStatsQuery = require('../../../src/core/services/features/audit/queries/getAuditStats/getAuditStatsQuery');
const GetActiveUsersQuery = require('../../../src/core/services/features/audit/queries/getActiveUsers/getActiveUsersQuery');
const GetAuditLogByIdQuery = require('../../../src/core/services/features/audit/queries/getAuditLogById/getAuditLogByIdQuery');
const CleanupAuditLogsCommand = require('../../../src/core/services/features/audit/commands/cleanupAuditLogs/cleanupAuditLogsCommand');
const ExportAuditLogsCommand = require('../../../src/core/services/features/audit/commands/exportAuditLogs/exportAuditLogsCommand');

jest.mock('../../../src/core/utils/logger');

describe('AuditController', () => {
  let controller;
  let mockGetAuditLogsHandler;
  let mockGetAuditStatsHandler;
  let mockGetActiveUsersHandler;
  let mockGetAuditLogByIdHandler;
  let mockCleanupAuditLogsHandler;
  let mockExportAuditLogsHandler;
  let mockReq;
  let mockRes;

  beforeEach(() => {
    mockGetAuditLogsHandler = { handle: jest.fn() };
    mockGetAuditStatsHandler = { handle: jest.fn() };
    mockGetActiveUsersHandler = { handle: jest.fn() };
    mockGetAuditLogByIdHandler = { handle: jest.fn() };
    mockCleanupAuditLogsHandler = { handle: jest.fn() };
    mockExportAuditLogsHandler = { handle: jest.fn() };

    controller = new AuditController(
      mockGetAuditLogsHandler,
      mockGetAuditStatsHandler,
      mockGetActiveUsersHandler,
      mockGetAuditLogByIdHandler,
      mockCleanupAuditLogsHandler,
      mockExportAuditLogsHandler
    );

    mockReq = {
      query: {},
      params: {},
      body: {}
    };

    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      setHeader: jest.fn().mockReturnThis(),
      send: jest.fn().mockReturnThis()
    };

    jest.clearAllMocks();
  });

  describe('getLogs', () => {
    it('should get audit logs successfully', async () => {
      const mockLogs = [
        { _id: '1', action: 'USER_LOGIN', userId: 'user1' },
        { _id: '2', action: 'USER_LOGOUT', userId: 'user2' }
      ];
      const mockPagination = { page: 1, limit: 10, total: 2 };

      mockGetAuditLogsHandler.handle.mockResolvedValue({
        logs: mockLogs,
        pagination: mockPagination
      });

      mockReq.query = { page: '1', limit: '10' };

      await controller.getLogs(mockReq, mockRes);

      expect(mockGetAuditLogsHandler.handle).toHaveBeenCalledWith(
        expect.any(GetAuditLogsQuery)
      );
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockLogs,
        pagination: mockPagination
      });
    });

    it('should filter logs by action', async () => {
      mockGetAuditLogsHandler.handle.mockResolvedValue({
        logs: [],
        pagination: { page: 1, limit: 10, total: 0 }
      });

      mockReq.query = { action: 'USER_LOGIN' };

      await controller.getLogs(mockReq, mockRes);

      expect(mockGetAuditLogsHandler.handle).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'USER_LOGIN' })
      );
    });

    it('should filter logs by date range', async () => {
      mockGetAuditLogsHandler.handle.mockResolvedValue({
        logs: [],
        pagination: { page: 1, limit: 10, total: 0 }
      });

      mockReq.query = { startDate: '2025-01-01', endDate: '2025-12-31' };

      await controller.getLogs(mockReq, mockRes);

      expect(mockGetAuditLogsHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
    });

    it('should handle errors', async () => {
      mockGetAuditLogsHandler.handle.mockRejectedValue(new Error('Database error'));

      await controller.getLogs(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error al obtener registros de auditoría',
        error: 'Database error'
      });
    });
  });

  describe('getStats', () => {
    it('should get audit statistics successfully', async () => {
      const mockStats = {
        totalLogs: 100,
        byAction: { USER_LOGIN: 50, USER_LOGOUT: 50 },
        byUser: { user1: 60, user2: 40 },
        timeRange: { start: '2025-01-01', end: '2025-12-31' }
      };

      mockGetAuditStatsHandler.handle.mockResolvedValue(mockStats);

      mockReq.query = { days: '30' };

      await controller.getStats(mockReq, mockRes);

      expect(mockGetAuditStatsHandler.handle).toHaveBeenCalledWith(
        expect.any(GetAuditStatsQuery)
      );
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockStats
      });
    });

    it('should get stats with custom date range', async () => {
      mockGetAuditStatsHandler.handle.mockResolvedValue({
        totalLogs: 10
      });

      mockReq.query = { startDate: '2025-01-01', endDate: '2025-01-31' };

      await controller.getStats(mockReq, mockRes);

      expect(mockGetAuditStatsHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
    });

    it('should handle errors', async () => {
      mockGetAuditStatsHandler.handle.mockRejectedValue(new Error('Calculation error'));

      await controller.getStats(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error al obtener estadísticas de auditoría',
        error: 'Calculation error'
      });
    });
  });

  describe('getMostActiveUsers', () => {
    it('should get most active users successfully', async () => {
      const mockUsers = [
        { userId: 'user1', username: 'admin', actionsCount: 150 },
        { userId: 'user2', username: 'operator', actionsCount: 80 },
        { userId: 'user3', username: 'manager', actionsCount: 50 }
      ];

      mockGetActiveUsersHandler.handle.mockResolvedValue(mockUsers);

      mockReq.query = { limit: '10' };

      await controller.getMostActiveUsers(mockReq, mockRes);

      expect(mockGetActiveUsersHandler.handle).toHaveBeenCalledWith(
        expect.any(GetActiveUsersQuery)
      );
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockUsers
      });
    });

    it('should get active users with custom limit', async () => {
      mockGetActiveUsersHandler.handle.mockResolvedValue([]);

      mockReq.query = { limit: '5' };

      await controller.getMostActiveUsers(mockReq, mockRes);

      expect(mockGetActiveUsersHandler.handle).toHaveBeenCalledWith(
        expect.objectContaining({ limit: '5' })
      );
    });

    it('should handle errors', async () => {
      mockGetActiveUsersHandler.handle.mockRejectedValue(new Error('Aggregation error'));

      await controller.getMostActiveUsers(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error al obtener usuarios más activos',
        error: 'Aggregation error'
      });
    });
  });

  describe('getLogById', () => {
    it('should get audit log by id successfully', async () => {
      const mockLog = {
        _id: 'log-id-123',
        action: 'USER_CREATED',
        userId: 'user1',
        metadata: { email: 'test@test.com' },
        timestamp: new Date()
      };

      mockGetAuditLogByIdHandler.handle.mockResolvedValue(mockLog);

      mockReq.params.id = 'log-id-123';

      await controller.getLogById(mockReq, mockRes);

      expect(mockGetAuditLogByIdHandler.handle).toHaveBeenCalledWith(
        expect.any(GetAuditLogByIdQuery)
      );
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockLog
      });
    });

    it('should return 404 if log not found', async () => {
      mockGetAuditLogByIdHandler.handle.mockRejectedValue(
        new Error('Registro de auditoría no encontrado')
      );

      mockReq.params.id = 'non-existent-id';

      await controller.getLogById(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Registro de auditoría no encontrado'
      });
    });

    it('should handle other errors with 500', async () => {
      mockGetAuditLogByIdHandler.handle.mockRejectedValue(new Error('Database error'));

      mockReq.params.id = 'log-id-123';

      await controller.getLogById(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error al obtener registro de auditoría',
        error: 'Database error'
      });
    });
  });

  describe('cleanup', () => {
    it('should cleanup old audit logs successfully', async () => {
      const mockResult = {
        message: 'Registros eliminados exitosamente',
        deletedCount: 150
      };

      mockCleanupAuditLogsHandler.handle.mockResolvedValue(mockResult);

      mockReq.query.days = '90';

      await controller.cleanup(mockReq, mockRes);

      expect(mockCleanupAuditLogsHandler.handle).toHaveBeenCalledWith(
        expect.any(CleanupAuditLogsCommand)
      );
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: mockResult.message,
        deletedCount: mockResult.deletedCount
      });
    });

    it('should cleanup with default days if not specified', async () => {
      mockCleanupAuditLogsHandler.handle.mockResolvedValue({
        message: 'Sin registros para eliminar',
        deletedCount: 0
      });

      await controller.cleanup(mockReq, mockRes);

      expect(mockCleanupAuditLogsHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
    });

    it('should handle errors', async () => {
      mockCleanupAuditLogsHandler.handle.mockRejectedValue(new Error('Deletion error'));

      mockReq.query.days = '30';

      await controller.cleanup(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error al limpiar registros de auditoría',
        error: 'Deletion error'
      });
    });
  });

  describe('exportToCSV', () => {
    it('should export audit logs to CSV successfully', async () => {
      const mockResult = {
        csv: 'ID,Action,User,Date\n1,USER_LOGIN,admin,2025-11-04',
        filename: 'audit-logs-2025-11-04.csv'
      };

      mockExportAuditLogsHandler.handle.mockResolvedValue(mockResult);

      mockReq.query = { startDate: '2025-01-01', endDate: '2025-12-31' };

      await controller.exportToCSV(mockReq, mockRes);

      expect(mockExportAuditLogsHandler.handle).toHaveBeenCalledWith(
        expect.any(ExportAuditLogsCommand)
      );
      expect(mockRes.setHeader).toHaveBeenCalledWith('Content-Type', 'text/csv; charset=utf-8');
      expect(mockRes.setHeader).toHaveBeenCalledWith(
        'Content-Disposition',
        `attachment; filename=${mockResult.filename}`
      );
      expect(mockRes.send).toHaveBeenCalledWith(mockResult.csv);
    });

    it('should export with filters', async () => {
      mockExportAuditLogsHandler.handle.mockResolvedValue({
        csv: 'empty',
        filename: 'audit-logs.csv'
      });

      mockReq.query = { action: 'USER_LOGIN', userId: 'user1' };

      await controller.exportToCSV(mockReq, mockRes);

      expect(mockExportAuditLogsHandler.handle).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'USER_LOGIN', userId: 'user1' })
      );
    });

    it('should handle errors', async () => {
      mockExportAuditLogsHandler.handle.mockRejectedValue(new Error('Export error'));

      await controller.exportToCSV(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error al exportar registros de auditoría',
        error: 'Export error'
      });
    });
  });
});

