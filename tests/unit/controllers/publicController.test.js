const controller = require('../../../src/adapters/controllers/publicController');
const ParkingCellRepository = require('../../../src/infrastructure/repositories/parkingCellRepository');
const HourSuggestionRepository = require('../../../src/infrastructure/repositories/hourSuggestionRepository');
const ParkingLayoutRepository = require('../../../src/infrastructure/repositories/parkingLayoutRepository');
const ColorConfigurationRepository = require('../../../src/infrastructure/repositories/colorConfigurationRepository');

jest.mock('../../../src/infrastructure/repositories/parkingCellRepository');
jest.mock('../../../src/infrastructure/repositories/hourSuggestionRepository');
jest.mock('../../../src/infrastructure/repositories/parkingLayoutRepository');
jest.mock('../../../src/infrastructure/repositories/colorConfigurationRepository');

describe('PublicController', () => {
  let mockReq;
  let mockRes;

  beforeEach(() => {
    mockReq = {};
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };

    // Mock de los repositories en el controller
    controller.parkingCellRepository = {
      getAll: jest.fn()
    };

    controller.hourSuggestionRepository = {
      getAll: jest.fn()
    };

    controller.parkingLayoutRepository = {
      getActiveLayout: jest.fn()
    };

    controller.colorConfigurationRepository = {
      getAllColors: jest.fn()
    };

    jest.clearAllMocks();
  });

  describe('getParkingStatus', () => {
    it('should return parking status successfully', async () => {
      const mockCells = [
        { id: '1', idStatic: 'A-01', state: 'disponible', type: 'estacionamiento' },
        { id: '2', idStatic: 'A-02', state: 'ocupado', type: 'estacionamiento' },
        { id: '3', idStatic: 'A-03', state: 'reservado', type: 'estacionamiento' },
        { id: '4', idStatic: 'A-04', state: 'inhabilitado', type: 'estacionamiento' }
      ];

      controller.parkingCellRepository.getAll.mockResolvedValue(mockCells);

      await controller.getParkingStatus(mockReq, mockRes);

      expect(controller.parkingCellRepository.getAll).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          cells: expect.arrayContaining([
            expect.objectContaining({
              id: '1',
              idStatic: 'A-01',
              state: 'disponible'
            })
          ]),
          summary: {
            total: 4,
            available: 1,
            occupied: 1,
            reserved: 1,
            disabled: 1
          },
          lastUpdate: expect.any(String)
        })
      );
    });

    it('should return empty cells when none exist', async () => {
      controller.parkingCellRepository.getAll.mockResolvedValue([]);

      await controller.getParkingStatus(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        cells: [],
        summary: {
          total: 0,
          available: 0,
          occupied: 0,
          reserved: 0,
          disabled: 0
        },
        lastUpdate: expect.any(String)
      });
    });

    it('should handle errors', async () => {
      controller.parkingCellRepository.getAll.mockRejectedValue(new Error('Database error'));

      await controller.getParkingStatus(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: 'Error al obtener el estado del parqueadero',
        message: 'Database error'
      });
    });

    it('should calculate summary correctly', async () => {
      const mockCells = [
        { id: '1', idStatic: 'A-01', state: 'disponible' },
        { id: '2', idStatic: 'A-02', state: 'disponible' },
        { id: '3', idStatic: 'A-03', state: 'ocupado' }
      ];

      controller.parkingCellRepository.getAll.mockResolvedValue(mockCells);

      await controller.getParkingStatus(mockReq, mockRes);

      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          summary: {
            total: 3,
            available: 2,
            occupied: 1,
            reserved: 0,
            disabled: 0
          }
        })
      );
    });
  });

  describe('getHourSuggestions', () => {
    it('should return active hour suggestions', async () => {
      const mockSuggestions = [
        {
          dayOfWeek: 'Lunes',
          suggestedHours: ['08:00', '09:00'],
          reason: 'Baja ocupación',
          isActive: true
        },
        {
          dayOfWeek: 'Martes',
          suggestedHours: ['10:00'],
          reason: 'Test',
          isActive: false // Inactivo, no debe aparecer
        },
        {
          dayOfWeek: 'Miércoles',
          suggestedHours: ['14:00'],
          isActive: true
        }
      ];

      controller.hourSuggestionRepository.getAll.mockResolvedValue(mockSuggestions);

      await controller.getHourSuggestions(mockReq, mockRes);

      expect(controller.hourSuggestionRepository.getAll).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        suggestions: [
          {
            day: 'Lunes',
            recommendedHours: ['08:00', '09:00'],
            reason: 'Baja ocupación'
          },
          {
            day: 'Miércoles',
            recommendedHours: ['14:00'],
            reason: 'Basado en patrones históricos'
          }
        ],
        lastUpdate: expect.any(String)
      });
    });

    it('should return empty array when no active suggestions', async () => {
      controller.hourSuggestionRepository.getAll.mockResolvedValue([]);

      await controller.getHourSuggestions(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        suggestions: [],
        lastUpdate: expect.any(String)
      });
    });

    it('should filter inactive suggestions', async () => {
      const mockSuggestions = [
        { dayOfWeek: 'Lunes', suggestedHours: [], isActive: false },
        { dayOfWeek: 'Martes', suggestedHours: [], isActive: false }
      ];

      controller.hourSuggestionRepository.getAll.mockResolvedValue(mockSuggestions);

      await controller.getHourSuggestions(mockReq, mockRes);

      expect(mockRes.json).toHaveBeenCalledWith({
        suggestions: [],
        lastUpdate: expect.any(String)
      });
    });

    it('should handle errors', async () => {
      controller.hourSuggestionRepository.getAll.mockRejectedValue(new Error('Database error'));

      await controller.getHourSuggestions(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: 'Error al obtener las sugerencias de horarios',
        message: 'Database error'
      });
    });
  });

  describe.skip('getLayout', () => {
    it('should return layout and colors successfully', async () => {
      const mockLayout = {
        _id: 'layout-id',
        name: 'Layout Principal',
        sectors: { A: [], B: [] }
      };

      const mockColors = [
        { type: 'disponible', color: '#00ff00' },
        { type: 'ocupado', color: '#ff0000' }
      ];

      controller.parkingLayoutRepository.getActiveLayout.mockResolvedValue(mockLayout);
      controller.colorConfigurationRepository.getAllColors.mockResolvedValue(mockColors);

      await controller.getLayout(mockReq, mockRes);

      expect(controller.parkingLayoutRepository.getActiveLayout).toHaveBeenCalled();
      expect(controller.colorConfigurationRepository.getAllColors).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        layout: mockLayout,
        colors: mockColors,
        lastUpdate: expect.any(String)
      });
    });

    it('should return 404 when no active layout', async () => {
      controller.parkingLayoutRepository.getActiveLayout.mockResolvedValue(null);

      await controller.getLayout(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: 'No hay un layout activo configurado',
        message: 'Contacte al administrador'
      });
    });

    it('should handle errors', async () => {
      controller.parkingLayoutRepository.getActiveLayout.mockRejectedValue(new Error('Database error'));

      await controller.getLayout(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: 'Error al obtener el layout',
        message: 'Database error'
      });
    });

    it('should return empty colors if none configured', async () => {
      const mockLayout = {
        _id: 'layout-id',
        name: 'Layout Test'
      };

      controller.parkingLayoutRepository.getActiveLayout.mockResolvedValue(mockLayout);
      controller.colorConfigurationRepository.getAllColors.mockResolvedValue([]);

      await controller.getLayout(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        layout: mockLayout,
        colors: [],
        lastUpdate: expect.any(String)
      });
    });
  });
});

