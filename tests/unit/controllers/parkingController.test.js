const ParkingController = require('../../../src/adapters/controllers/parkingController');

jest.mock('../../../src/core/utils/logger');
jest.mock('../../../src/core/services/auditService');
jest.mock('../../../src/infrastructure/websocket/realtimeEvents');

process.env.NODE_ENV = 'development';

describe('ParkingController', () => {
  let controller;
  let mockGetParkingCellWithRecomendationsUseCase;
  let mockBulkStatusWithHistoryUseCase;
  let mockGetAllParkingCellHandler;
  let mockUpsertParkingCellHandler;
  let mockReq;
  let mockRes;

  beforeEach(() => {
    // Mock UseCases y Handlers
    mockGetParkingCellWithRecomendationsUseCase = {
      execute: jest.fn()
    };
    mockBulkStatusWithHistoryUseCase = {
      execute: jest.fn()
    };
    mockGetAllParkingCellHandler = {
      handle: jest.fn()
    };
    mockUpsertParkingCellHandler = {
      handle: jest.fn()
    };

    controller = new ParkingController(
      mockGetParkingCellWithRecomendationsUseCase,
      mockBulkStatusWithHistoryUseCase,
      mockGetAllParkingCellHandler,
      mockUpsertParkingCellHandler
    );

    // Mock Express req/res
    mockReq = {
      params: {},
      body: {},
      query: {},
      user: {
        id: 'test-user-id',
        username: 'testuser',
        email: 'test@example.com',
        name: 'Test',
        lastName: 'User'
      },
      ip: '127.0.0.1',
      connection: { remoteAddress: '127.0.0.1' },
      method: 'GET',
      path: '/api/parking',
      get: jest.fn((header) => {
        if (header === 'user-agent') return 'jest-test';
        return null;
      })
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
  });

  describe('getParkingStatus', () => {
    it('should return complete parking status successfully', async () => {
      const mockData = {
        parkingCells: [
          { id: 'cell1', idStatic: 'A-01', state: 'libre' },
          { id: 'cell2', idStatic: 'A-02', state: 'ocupado' }
        ],
        recommendations: [
          { type: 'optimization', message: 'Test recommendation' }
        ]
      };

      mockGetParkingCellWithRecomendationsUseCase.execute.mockResolvedValue(mockData);

      await controller.getParkingStatus(mockReq, mockRes);

      expect(mockGetParkingCellWithRecomendationsUseCase.execute).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        Parqueaderos: expect.any(Array),
        Recomendaciones: mockData.recommendations,
        cells: expect.any(Array),
        recommendations: mockData.recommendations,
        summary: {
          total: 2,
          available: 1,
          occupied: 1,
          reserved: 0,
          disabled: 0
        },
        lastUpdate: expect.any(String)
      });
    });

    it('should handle errors gracefully', async () => {
      mockGetParkingCellWithRecomendationsUseCase.execute.mockRejectedValue(
        new Error('Database connection failed')
      );

      await controller.getParkingStatus(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Error interno al obtener el estado del parqueadero',
        error: 'Database connection failed'
      });
    });
  });

  describe('getParkingStats', () => {
    it('should return parking statistics successfully', async () => {
      const mockData = {
        parkingCells: [
          { state: 'libre' },
          { state: 'ocupado' },
          { state: 'ocupado' }
        ]
      };

      mockGetParkingCellWithRecomendationsUseCase.execute.mockResolvedValue(mockData);

      await controller.getParkingStats(mockReq, mockRes);

      expect(mockGetParkingCellWithRecomendationsUseCase.execute).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: {
          total: 3,
          available: 1,
          occupied: 2,
          reserved: 0,
          disabled: 0,
          occupancyRate: '66.67',
          availabilityRate: '33.33'
        }
      });
    });
  });

  describe('getRecommendations', () => {
    it('should return only recommendations', async () => {
      const mockData = {
        recommendations: [
          { type: 'optimization', priority: 'high', message: 'Test 1' },
          { type: 'alert', priority: 'medium', message: 'Test 2' }
        ]
      };

      mockGetParkingCellWithRecomendationsUseCase.execute.mockResolvedValue(mockData);

      await controller.getRecommendations(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockData.recommendations
      });
    });
  });

  describe('getAllCells', () => {
    it('should return all parking cells', async () => {
      const mockCells = [
        { id: 'cell1', idStatic: 'A-01', state: 'disponible' },
        { id: 'cell2', idStatic: 'A-02', state: 'ocupado' }
      ];

      mockGetAllParkingCellHandler.handle.mockResolvedValue(mockCells);

      await controller.getAllCells(mockReq, mockRes);

      expect(mockGetAllParkingCellHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(mockCells);
    });

    it('should return empty array when no cells exist', async () => {
      mockGetAllParkingCellHandler.handle.mockResolvedValue([]);

      await controller.getAllCells(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith([]);
    });
  });

  describe('getCellById', () => {
    it('should return a specific cell by ID', async () => {
      mockReq.params.id = 'cell123';
      const mockCells = [
        { id: 'cell123', idStatic: 'A-01', state: 'disponible' }
      ];

      mockGetAllParkingCellHandler.handle.mockResolvedValue(mockCells);

      await controller.getCellById(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockCells[0]
      });
    });

    it('should return 404 when cell not found', async () => {
      mockReq.params.id = 'nonexistent';
      mockGetAllParkingCellHandler.handle.mockResolvedValue([]);

      await controller.getCellById(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Celda nonexistent no encontrada'
      });
    });
  });

  describe('updateCellStatus', () => {
    it('should update cell status successfully', async () => {
      mockReq.params.id = 'cell123';
      mockReq.body = {
        state: 'ocupado'
      };

      const mockUpdatedCell = {
        id: 'cell123',
        idStatic: 'A-01',
        state: 'ocupado'
      };

      mockUpsertParkingCellHandler.handle.mockResolvedValue(mockUpdatedCell);

      await controller.updateCellStatus(mockReq, mockRes);

      expect(mockUpsertParkingCellHandler.handle).toHaveBeenCalledWith(
        expect.any(Object)
      );
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Estado actualizado exitosamente'
      });
    });

    it('should handle validation errors', async () => {
      mockReq.params.id = 'cell123';
      mockReq.body = {
        state: 'invalid_state'
      };

      mockUpsertParkingCellHandler.handle.mockRejectedValue(
        new Error('Estado inválido')
      );

      await controller.updateCellStatus(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'No se pudo actualizar la celda',
        error: {
          code: 'ERR_CELL_004',
          technical: 'Estado inválido',
          timestamp: expect.any(String)
        },
        success: false
      });
    });
  });

  describe('bulkUpdateStatus', () => {
    it('should update multiple cells successfully', async () => {
      mockReq.body = {
        updates: [
          { idStatic: 'A-01', state: 'disponible' },
          { idStatic: 'A-02', state: 'ocupado' }
        ]
      };

      const mockResult = {
        updated: 2,
        cells: [
          { idStatic: 'A-01', state: 'disponible' },
          { idStatic: 'A-02', state: 'ocupado' }
        ]
      };

      mockBulkStatusWithHistoryUseCase.execute.mockResolvedValue(mockResult);

      await controller.bulkUpdateStatus(mockReq, mockRes);

      expect(mockBulkStatusWithHistoryUseCase.execute).toHaveBeenCalledWith(expect.any(Object));
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Estados actualizados exitosamente'
      });
    });

    it('should handle empty updates array', async () => {
      mockReq.body = {
        updates: []
      };

      mockBulkStatusWithHistoryUseCase.execute.mockResolvedValue({ updated: 0, cells: [] });

      await controller.bulkUpdateStatus(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Estados actualizados exitosamente'
      });
    });

    it('should handle bulk update errors', async () => {
      mockReq.body = {
        updates: [
          { idStatic: 'A-01', state: 'disponible' }
        ]
      };

      mockBulkStatusWithHistoryUseCase.execute.mockRejectedValue(
        new Error('Database transaction failed')
      );

      await controller.bulkUpdateStatus(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'No se pudo actualizar las celdas seleccionadas',
        error: {
          code: 'ERR_CELL_006',
          technical: 'Database transaction failed',
          timestamp: expect.any(String)
        },
        success: false
      });
    });
  });

  describe('Legacy Methods (Backward Compatibility)', () => {
    describe('getDashboardData', () => {
      it('should redirect to getParkingStatus', async () => {
        const mockData = {
          parkingCells: [],
          recommendations: []
        };

        mockGetParkingCellWithRecomendationsUseCase.execute.mockResolvedValue(mockData);

        await controller.getDashboardData(mockReq, mockRes);

        expect(mockGetParkingCellWithRecomendationsUseCase.execute).toHaveBeenCalled();
        expect(mockRes.status).toHaveBeenCalledWith(200);
      });
    });

    describe('getAll', () => {
      it('should redirect to getAllCells', async () => {
        mockGetAllParkingCellHandler.handle.mockResolvedValue([]);

        await controller.getAll(mockReq, mockRes);

        expect(mockGetAllParkingCellHandler.handle).toHaveBeenCalled();
        expect(mockRes.status).toHaveBeenCalledWith(200);
      });
    });

    describe('updateStatus', () => {
      it('should redirect to updateCellStatus', async () => {
        mockReq.params.id = 'cell123';
        mockReq.body = { state: 'disponible' };

        mockUpsertParkingCellHandler.handle.mockResolvedValue({
          id: 'cell123',
          state: 'disponible'
        });

        await controller.updateStatus(mockReq, mockRes);

        expect(mockUpsertParkingCellHandler.handle).toHaveBeenCalled();
        expect(mockRes.status).toHaveBeenCalledWith(200);
      });
    });

    describe('bulkStatusUpdate', () => {
      it('should redirect to bulkUpdateStatus', async () => {
        mockReq.body = {
          updates: [{ idStatic: 'A-01', state: 'disponible' }]
        };

        mockBulkStatusWithHistoryUseCase.execute.mockResolvedValue({
          updated: 1,
          cells: []
        });

        await controller.bulkStatusUpdate(mockReq, mockRes);

        expect(mockBulkStatusWithHistoryUseCase.execute).toHaveBeenCalled();
        expect(mockRes.status).toHaveBeenCalledWith(200);
      });
    });
  });
});

