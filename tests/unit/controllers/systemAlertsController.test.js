const SystemAlertsController = require('../../../src/adapters/controllers/systemAlertsController');
const auditService = require('../../../src/core/services/auditService');

jest.mock('../../../src/core/services/auditService');

describe('SystemAlertsController', () => {
  let controller;
  let mockGetSystemAlertsHandler;
  let mockCreateSystemAlertHandler;
  let mockSeedDefaultAlertsHandler;
  let mockGetAlertConfigurationHandler;
  let mockUpdateAlertConfigurationHandler;
  let mockDeleteSystemAlertHandler;
  let mockUpdateSystemAlertHandler;
  let mockReq;
  let mockRes;

  beforeEach(() => {
    mockGetSystemAlertsHandler = { handle: jest.fn() };
    mockCreateSystemAlertHandler = { handle: jest.fn() };
    mockSeedDefaultAlertsHandler = { handle: jest.fn() };
    mockGetAlertConfigurationHandler = { handle: jest.fn() };
    mockUpdateAlertConfigurationHandler = { handle: jest.fn() };
    mockDeleteSystemAlertHandler = { handle: jest.fn() };
    mockUpdateSystemAlertHandler = { handle: jest.fn() };

    controller = new SystemAlertsController(
      mockGetSystemAlertsHandler,
      mockCreateSystemAlertHandler,
      mockSeedDefaultAlertsHandler,
      mockGetAlertConfigurationHandler,
      mockUpdateAlertConfigurationHandler,
      mockDeleteSystemAlertHandler,
      mockUpdateSystemAlertHandler
    );

    mockReq = {
      body: {},
      params: {},
      query: {},
      user: {
        _id: 'user-123',
        email: 'test@test.com',
        username: 'testuser'
      }
    };

    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };

    jest.clearAllMocks();
  });

  describe('getSystemAlerts / getAll', () => {
    it('should get all system alerts successfully', async () => {
      const mockAlerts = [
        {
          _id: 'alert-1',
          type: 'INFO',
          message: 'Sistema funcionando correctamente',
          priority: 'low',
          isActive: true
        },
        {
          _id: 'alert-2',
          type: 'WARNING',
          message: 'Mantenimiento programado para esta noche',
          priority: 'medium',
          isActive: true
        }
      ];

      mockGetSystemAlertsHandler.handle.mockResolvedValue(mockAlerts);

      await controller.getSystemAlerts(mockReq, mockRes);

      expect(mockGetSystemAlertsHandler.handle).toHaveBeenCalled();
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockAlerts
      });
    });

    it('should use getAll alias', async () => {
      mockGetSystemAlertsHandler.handle.mockResolvedValue([]);

      await controller.getAll(mockReq, mockRes);

      expect(mockGetSystemAlertsHandler.handle).toHaveBeenCalled();
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: []
      });
    });

    it('should return empty array when no alerts', async () => {
      mockGetSystemAlertsHandler.handle.mockResolvedValue([]);

      await controller.getSystemAlerts(mockReq, mockRes);

      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: []
      });
    });

    it('should handle errors', async () => {
      mockGetSystemAlertsHandler.handle.mockRejectedValue(new Error('Database error'));

      await controller.getSystemAlerts(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error al obtener alertas del sistema',
        error: 'Database error'
      });
    });
  });

  describe('createSystemAlert / create', () => {
    it('should create system alert successfully', async () => {
      const mockAlertData = {
        type: 'WARNING',
        message: 'Mantenimiento programado',
        priority: 'high',
        expiresAt: new Date('2025-12-31')
      };

      const mockCreatedAlert = {
        _id: 'alert-new',
        ...mockAlertData,
        isActive: true,
        createdAt: new Date()
      };

      mockCreateSystemAlertHandler.handle.mockResolvedValue(mockCreatedAlert);

      mockReq.body = mockAlertData;

      await controller.createSystemAlert(mockReq, mockRes);

      expect(mockCreateSystemAlertHandler.handle).toHaveBeenCalledWith(mockAlertData);
      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'SYSTEM_ALERT_CREATED',
          module: 'SYSTEM_ALERTS',
          details: expect.stringContaining('Mantenimiento programado')
        })
      );
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith(mockCreatedAlert);
    });

    it('should use create alias', async () => {
      mockCreateSystemAlertHandler.handle.mockResolvedValue({ _id: 'new' });

      mockReq.body = { message: 'Test' };

      await controller.create(mockReq, mockRes);

      expect(mockCreateSystemAlertHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(201);
    });

    it('should handle creation errors and log to audit', async () => {
      mockCreateSystemAlertHandler.handle.mockRejectedValue(
        new Error('Validation error')
      );

      mockReq.body = { type: 'INVALID' };

      await controller.createSystemAlert(mockReq, mockRes);

      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'SYSTEM_ALERT_CREATED',
          status: 'ERROR'
        })
      );
      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Error al crear alerta del sistema',
        error: 'Validation error'
      });
    });
  });

  describe('seedDefaultAlerts', () => {
    it('should seed default alerts successfully', async () => {
      const mockSeededAlerts = {
        created: 5,
        skipped: 2,
        message: 'Alertas precargadas exitosamente',
        alerts: [
          { type: 'INFO', message: 'Sistema inicializado' },
          { type: 'INFO', message: 'Base de datos conectada' }
        ]
      };

      mockSeedDefaultAlertsHandler.handle.mockResolvedValue(mockSeededAlerts);

      await controller.seedDefaultAlerts(mockReq, mockRes);

      expect(mockSeedDefaultAlertsHandler.handle).toHaveBeenCalled();
      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'SYSTEM_ALERTS_SEEDED',
          module: 'SYSTEM_ALERTS'
        })
      );
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: mockSeededAlerts.message,
        data: mockSeededAlerts
      });
    });

    it('should handle seeding errors', async () => {
      mockSeedDefaultAlertsHandler.handle.mockRejectedValue(
        new Error('Seed error')
      );

      await controller.seedDefaultAlerts(mockReq, mockRes);

      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'SYSTEM_ALERTS_SEEDED',
          status: 'ERROR'
        })
      );
      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error al precargar alertas por defecto',
        error: 'Seed error'
      });
    });
  });

  describe('getConfiguration', () => {
    it('should get alert configuration successfully via getConfiguration', async () => {
      const mockConfig = {
        maxActiveAlerts: 10,
        defaultPriority: 'medium',
        autoExpireAfterDays: 30,
        enableEmailNotifications: true
      };

      mockGetAlertConfigurationHandler.handle.mockResolvedValue(mockConfig);

      await controller.getConfiguration(mockReq, mockRes);

      expect(mockGetAlertConfigurationHandler.handle).toHaveBeenCalledWith({});
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockConfig
      });
    });

    it('should handle configuration retrieval errors', async () => {
      mockGetAlertConfigurationHandler.handle.mockRejectedValue(
        new Error('Config not found')
      );

      await controller.getConfiguration(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Error al obtener configuración',
        error: 'Config not found'
      });
    });
  });

  describe('updateConfiguration', () => {
    it('should update alert configuration successfully', async () => {
      const mockConfigUpdate = {
        maxActiveAlerts: 15,
        defaultPriority: 'high'
      };

      const mockUpdatedConfig = {
        ...mockConfigUpdate,
        enableEmailNotifications: true,
        autoExpireAfterDays: 30
      };

      mockUpdateAlertConfigurationHandler.handle.mockResolvedValue(mockUpdatedConfig);

      mockReq.body = mockConfigUpdate;

      await controller.updateConfiguration(mockReq, mockRes);

      expect(mockUpdateAlertConfigurationHandler.handle).toHaveBeenCalledWith(
        expect.objectContaining(mockConfigUpdate)
      );
      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'ALERT_CONFIG_UPDATED',
          module: 'SYSTEM_ALERTS'
        })
      );
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Configuración actualizada exitosamente',
        data: mockUpdatedConfig
      });
    });

    it('should handle update errors and log to audit', async () => {
      mockUpdateAlertConfigurationHandler.handle.mockRejectedValue(
        new Error('Invalid config')
      );

      mockReq.body = { invalidField: 'value' };

      await controller.updateConfiguration(mockReq, mockRes);

      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'ALERT_CONFIG_UPDATED',
          status: 'ERROR'
        })
      );
      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Error al actualizar configuración',
        error: 'Invalid config'
      });
    });
  });

  describe('delete', () => {
    it('should delete system alert successfully via delete', async () => {
      mockDeleteSystemAlertHandler.handle.mockResolvedValue({
        message: 'Alerta eliminada exitosamente',
        deletedId: 'alert-to-delete'
      });

      mockReq.params.id = 'alert-to-delete';

      await controller.delete(mockReq, mockRes);

      expect(mockDeleteSystemAlertHandler.handle).toHaveBeenCalledWith(expect.any(Object));
      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'SYSTEM_ALERT_DELETED',
          module: 'SYSTEM_ALERTS'
        })
      );
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Alerta eliminada exitosamente',
        deletedId: 'alert-to-delete'
      });
    });

    it('should handle deletion errors and log to audit', async () => {
      mockDeleteSystemAlertHandler.handle.mockRejectedValue(
        new Error('Alert not found')
      );

      mockReq.params.id = 'non-existent';

      await controller.delete(mockReq, mockRes);

      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'SYSTEM_ALERT_DELETED',
          status: 'ERROR'
        })
      );
      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error al eliminar alerta del sistema',
        error: 'Alert not found'
      });
    });
  });

  describe('update', () => {
    it('should update system alert successfully via update', async () => {
      const mockUpdateData = {
        message: 'Updated message',
        priority: 'high'
      };

      const mockUpdatedAlert = {
        _id: 'alert-123',
        ...mockUpdateData,
        type: 'WARNING',
        isActive: true
      };

      mockUpdateSystemAlertHandler.handle.mockResolvedValue(mockUpdatedAlert);

      mockReq.params.id = 'alert-123';
      mockReq.body = mockUpdateData;

      await controller.update(mockReq, mockRes);

      expect(mockUpdateSystemAlertHandler.handle).toHaveBeenCalledWith(expect.any(Object));
      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'SYSTEM_ALERT_UPDATED',
          module: 'SYSTEM_ALERTS'
        })
      );
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Alerta actualizada exitosamente',
        data: mockUpdatedAlert
      });
    });

    it('should handle update errors and log to audit', async () => {
      mockUpdateSystemAlertHandler.handle.mockRejectedValue(
        new Error('Update failed')
      );

      mockReq.params.id = 'alert-123';
      mockReq.body = { message: 'New message' };

      await controller.update(mockReq, mockRes);

      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'SYSTEM_ALERT_UPDATED',
          status: 'ERROR'
        })
      );
      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error al actualizar alerta del sistema',
        error: 'Update failed'
      });
    });
  });
});

