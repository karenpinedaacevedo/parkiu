const ReservationController = require('../../../src/adapters/controllers/reservationController');
const auditService = require('../../../src/core/services/auditService');
const { createError } = require('../../../src/shared/utils/errorMessages');

jest.mock('../../../src/core/services/auditService');
jest.mock('../../../src/core/utils/logger');
jest.mock('../../../src/shared/utils/errorMessages', () => ({
  createError: jest.fn((category, type, message, code) => ({
    success: false,
    error: {
      code,
      category,
      type,
      message,
      technical: message
    }
  })),
  ERROR_MESSAGES: {}
}));

describe('ReservationController', () => {
  let controller;
  let mockHandlers;
  let mockRealtimeEvents;
  let mockReq;
  let mockRes;

  beforeEach(() => {
    mockHandlers = {
      getReservationsHandler: { handle: jest.fn() },
      getReservationByIdHandler: { handle: jest.fn() },
      createReservationHandler: { handle: jest.fn() },
      updateReservationHandler: { handle: jest.fn() },
      deleteReservationHandler: { handle: jest.fn() },
      getReservationStatsHandler: { handle: jest.fn() },
      getReservationsByUserHandler: { handle: jest.fn() },
      getReservationsByCellHandler: { handle: jest.fn() },
      checkAvailabilityHandler: { handle: jest.fn() },
      cancelReservationHandler: { handle: jest.fn() },
      completeReservationHandler: { handle: jest.fn() }
    };

    mockRealtimeEvents = {
      emitReservationCreated: jest.fn(),
      emitReservationUpdated: jest.fn(),
      emitReservationDeleted: jest.fn(),
      emitReservationCancelled: jest.fn(),
      emitReservationCompleted: jest.fn(),
      emitReservationStatsUpdated: jest.fn()
    };

    controller = new ReservationController(
      mockHandlers.getReservationsHandler,
      mockHandlers.getReservationByIdHandler,
      mockHandlers.createReservationHandler,
      mockHandlers.updateReservationHandler,
      mockHandlers.deleteReservationHandler,
      mockHandlers.getReservationStatsHandler,
      mockHandlers.getReservationsByUserHandler,
      mockHandlers.getReservationsByCellHandler,
      mockHandlers.checkAvailabilityHandler,
      mockHandlers.cancelReservationHandler,
      mockHandlers.completeReservationHandler,
      mockRealtimeEvents
    );

    mockReq = {
      query: {},
      params: {},
      body: {},
      user: {
        id: 'user-123',
        username: 'testuser',
        email: 'test@test.com'
      },
      ip: '127.0.0.1',
      connection: { remoteAddress: '127.0.0.1' },
      get: jest.fn().mockReturnValue('test-agent')
    };

    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };

    jest.clearAllMocks();
  });

  describe('getReservations', () => {
    it('should get all reservations successfully', async () => {
      const mockResult = {
        data: [
          { _id: '1', cellId: 'A-01', status: 'active' },
          { _id: '2', cellId: 'B-02', status: 'pending' }
        ],
        total: 2,
        page: 1,
        limit: 10
      };

      mockHandlers.getReservationsHandler.handle.mockResolvedValue(mockResult);

      await controller.getReservations(mockReq, mockRes);

      expect(mockHandlers.getReservationsHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockResult.data,
        total: mockResult.total,
        page: mockResult.page,
        limit: mockResult.limit
      });
    });

    it('should filter reservations by status', async () => {
      mockReq.query = { status: 'active', page: '1', limit: '10' };

      mockHandlers.getReservationsHandler.handle.mockResolvedValue({
        data: [],
        total: 0,
        page: 1,
        limit: 10
      });

      await controller.getReservations(mockReq, mockRes);

      expect(mockHandlers.getReservationsHandler.handle).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'active' })
      );
    });

    it('should handle errors', async () => {
      mockHandlers.getReservationsHandler.handle.mockRejectedValue(
        new Error('Database error')
      );

      await controller.getReservations(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error interno al obtener las reservas',
        error: 'Database error'
      });
    });
  });

  describe('getReservationById', () => {
    it('should get reservation by id successfully', async () => {
      const mockReservation = {
        _id: 'res-123',
        cellId: 'A-01',
        status: 'active'
      };

      mockHandlers.getReservationByIdHandler.handle.mockResolvedValue(mockReservation);

      mockReq.params.id = 'res-123';

      await controller.getReservationById(mockReq, mockRes);

      expect(mockHandlers.getReservationByIdHandler.handle).toHaveBeenCalledWith({
        id: 'res-123'
      });
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockReservation
      });
    });

    it('should return 404 if reservation not found', async () => {
      mockHandlers.getReservationByIdHandler.handle.mockResolvedValue(null);

      mockReq.params.id = 'non-existent';

      await controller.getReservationById(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Reserva no encontrada'
      });
    });

    it('should handle errors', async () => {
      mockHandlers.getReservationByIdHandler.handle.mockRejectedValue(
        new Error('Database error')
      );

      mockReq.params.id = 'res-123';

      await controller.getReservationById(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error interno al obtener la reserva',
        error: 'Database error'
      });
    });
  });

  describe('getReservationStats', () => {
    it('should get reservation stats successfully', async () => {
      const mockStats = {
        total: 100,
        active: 50,
        pending: 30,
        completed: 20
      };

      mockHandlers.getReservationStatsHandler.handle.mockResolvedValue(mockStats);

      await controller.getReservationStats(mockReq, mockRes);

      expect(mockHandlers.getReservationStatsHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockStats
      });
    });

    it('should handle errors', async () => {
      mockHandlers.getReservationStatsHandler.handle.mockRejectedValue(
        new Error('Stats error')
      );

      await controller.getReservationStats(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error interno al obtener las estadísticas',
        error: 'Stats error'
      });
    });
  });

  describe('getReservationsByUser', () => {
    it('should get reservations by user successfully', async () => {
      const mockReservations = [
        { _id: '1', userId: 'user-123' },
        { _id: '2', userId: 'user-123' }
      ];

      mockHandlers.getReservationsByUserHandler.handle.mockResolvedValue(mockReservations);

      mockReq.params.userId = 'user-123';

      await controller.getReservationsByUser(mockReq, mockRes);

      expect(mockHandlers.getReservationsByUserHandler.handle).toHaveBeenCalledWith({
        userId: 'user-123'
      });
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockReservations,
        count: mockReservations.length
      });
    });

    it('should handle errors', async () => {
      mockHandlers.getReservationsByUserHandler.handle.mockRejectedValue(
        new Error('User error')
      );

      mockReq.params.userId = 'user-123';

      await controller.getReservationsByUser(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getReservationsByCell', () => {
    it('should get reservations by cell successfully', async () => {
      const mockReservations = [
        { _id: '1', cellId: 'A-01' },
        { _id: '2', cellId: 'A-01' }
      ];

      mockHandlers.getReservationsByCellHandler.handle.mockResolvedValue(mockReservations);

      mockReq.params.cellId = 'A-01';

      await controller.getReservationsByCell(mockReq, mockRes);

      expect(mockHandlers.getReservationsByCellHandler.handle).toHaveBeenCalledWith({
        cellId: 'A-01'
      });
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockReservations,
        count: mockReservations.length
      });
    });

    it('should handle errors', async () => {
      mockHandlers.getReservationsByCellHandler.handle.mockRejectedValue(
        new Error('Cell error')
      );

      mockReq.params.cellId = 'A-01';

      await controller.getReservationsByCell(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('checkAvailability', () => {
    it('should check availability successfully', async () => {
      const mockIsAvailable = true;

      mockHandlers.checkAvailabilityHandler.handle.mockResolvedValue(mockIsAvailable);

      mockReq.query = {
        cellId: 'A-01',
        startTime: '2025-11-04T10:00:00Z',
        endTime: '2025-11-04T12:00:00Z'
      };

      await controller.checkAvailability(mockReq, mockRes);

      expect(mockHandlers.checkAvailabilityHandler.handle).toHaveBeenCalledWith({
        cellId: 'A-01',
        startTime: '2025-11-04T10:00:00Z',
        endTime: '2025-11-04T12:00:00Z'
      });
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: { available: mockIsAvailable }
      });
    });

    it('should return 400 if missing required fields', async () => {
      mockReq.query = { cellId: 'A-01' }; // Missing startTime and endTime

      await controller.checkAvailability(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'cellId, startTime y endTime son requeridos'
      });
    });

    it('should handle errors', async () => {
      mockHandlers.checkAvailabilityHandler.handle.mockRejectedValue(
        new Error('Availability error')
      );

      mockReq.query = {
        cellId: 'A-01',
        startTime: '2025-11-04T10:00:00Z',
        endTime: '2025-11-04T12:00:00Z'
      };

      await controller.checkAvailability(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('createReservation', () => {
    it('should create single reservation successfully', async () => {
      const mockResult = {
        _id: 'new-res',
        cellId: 'A-01',
        status: 'active',
        userId: 'user-123',
        startTime: '2025-11-04T10:00:00Z',
        endTime: '2025-11-04T12:00:00Z'
      };

      mockHandlers.createReservationHandler.handle.mockResolvedValue(mockResult);

      mockReq.body = {
        cellId: 'A-01',
        startTime: '2025-11-04T10:00:00Z',
        endTime: '2025-11-04T12:00:00Z'
      };

      await controller.createReservation(mockReq, mockRes);

      expect(mockHandlers.createReservationHandler.handle).toHaveBeenCalled();
      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'RESERVATION_CREATED',
          success: true
        })
      );
      expect(mockRealtimeEvents.emitReservationCreated).toHaveBeenCalledWith(mockResult);
      expect(mockRealtimeEvents.emitReservationStatsUpdated).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Reserva creada exitosamente',
        data: mockResult
      });
    });

    it('should create bulk reservations successfully', async () => {
      const mockBulkResult = {
        success: true,
        created: 5,
        failed: 2,
        results: []
      };

      mockHandlers.createReservationHandler.handle.mockResolvedValue(mockBulkResult);

      mockReq.body = { reservations: [{}, {}, {}] };

      await controller.createReservation(mockReq, mockRes);

      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'RESERVATION_CREATED_BULK'
        })
      );
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: '5 reserva(s) creada(s) exitosamente, 2 fallida(s)',
        data: mockBulkResult
      });
    });

    it('should handle creation errors', async () => {
      mockHandlers.createReservationHandler.handle.mockRejectedValue(
        new Error('Cell not available')
      );

      await controller.createReservation(mockReq, mockRes);

      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'RESERVATION_CREATED',
          success: false
        })
      );
      expect(createError).toHaveBeenCalledWith(
        'RESERVATION',
        'CREATION_FAILED',
        'Cell not available',
        'ERR_RES_003'
      );
      expect(mockRes.status).toHaveBeenCalledWith(400);
    });
  });

  describe('updateReservation', () => {
    it('should update reservation successfully', async () => {
      const mockOldReservation = {
        data: {
          startTime: '2025-11-04T10:00:00Z',
          endTime: '2025-11-04T12:00:00Z',
          status: 'pending'
        }
      };

      const mockUpdatedReservation = {
        _id: 'res-123',
        startTime: '2025-11-04T11:00:00Z',
        endTime: '2025-11-04T13:00:00Z',
        status: 'active'
      };

      mockHandlers.getReservationByIdHandler.handle.mockResolvedValue(mockOldReservation);
      mockHandlers.updateReservationHandler.handle.mockResolvedValue(mockUpdatedReservation);

      mockReq.params.id = 'res-123';
      mockReq.body = {
        startTime: '2025-11-04T11:00:00Z',
        endTime: '2025-11-04T13:00:00Z'
      };

      await controller.updateReservation(mockReq, mockRes);

      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'RESERVATION_UPDATED',
          success: true
        })
      );
      expect(mockRealtimeEvents.emitReservationUpdated).toHaveBeenCalledWith(mockUpdatedReservation);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Reserva actualizada exitosamente',
        data: mockUpdatedReservation
      });
    });

    it('should handle update errors', async () => {
      mockHandlers.getReservationByIdHandler.handle.mockResolvedValue({ data: {} });
      mockHandlers.updateReservationHandler.handle.mockRejectedValue(
        new Error('Update failed')
      );

      mockReq.params.id = 'res-123';

      await controller.updateReservation(mockReq, mockRes);

      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'RESERVATION_UPDATED',
          success: false
        })
      );
      expect(mockRes.status).toHaveBeenCalledWith(400);
    });
  });

  describe('deleteReservation', () => {
    it('should delete reservation successfully', async () => {
      const mockReservation = {
        data: {
          cellId: 'A-01',
          status: 'active'
        }
      };

      mockHandlers.getReservationByIdHandler.handle.mockResolvedValue(mockReservation);
      mockHandlers.deleteReservationHandler.handle.mockResolvedValue(true);

      mockReq.params.id = 'res-123';

      await controller.deleteReservation(mockReq, mockRes);

      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'RESERVATION_DELETED',
          success: true
        })
      );
      expect(mockRealtimeEvents.emitReservationDeleted).toHaveBeenCalledWith('res-123');
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Reserva eliminada exitosamente'
      });
    });

    it('should handle deletion errors', async () => {
      mockHandlers.getReservationByIdHandler.handle.mockResolvedValue({ data: {} });
      mockHandlers.deleteReservationHandler.handle.mockRejectedValue(
        new Error('Delete failed')
      );

      mockReq.params.id = 'res-123';

      await controller.deleteReservation(mockReq, mockRes);

      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'RESERVATION_DELETED',
          success: false
        })
      );
      expect(mockRes.status).toHaveBeenCalledWith(400);
    });
  });
});

