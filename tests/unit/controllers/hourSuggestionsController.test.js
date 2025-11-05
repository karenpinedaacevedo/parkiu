const HourSuggestionsController = require('../../../src/adapters/controllers/hourSuggestionsController');

describe('HourSuggestionsController', () => {
  let controller;
  let mockHandler;
  let mockReq;
  let mockRes;

  beforeEach(() => {
    mockHandler = {
      handle: jest.fn()
    };

    mockReq = {};
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };

    controller = new HourSuggestionsController(mockHandler);

    jest.clearAllMocks();
  });

  describe('getHourSuggestions', () => {
    it('should return hour suggestions successfully', async () => {
      const mockSuggestions = [
        {
          dayOfWeek: 'Lunes',
          suggestedHours: ['08:00', '09:00', '10:00'],
          reason: 'Baja ocupación histórica'
        },
        {
          dayOfWeek: 'Martes',
          suggestedHours: ['14:00', '15:00'],
          reason: 'Período con alta disponibilidad'
        },
        {
          dayOfWeek: 'Miércoles',
          suggestedHours: ['11:00', '12:00'],
          reason: 'Horario recomendado'
        }
      ];

      mockHandler.handle.mockResolvedValue(mockSuggestions);

      await controller.getHourSuggestions(mockReq, mockRes);

      expect(mockHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockSuggestions
      });
    });

    it('should return empty array when no suggestions', async () => {
      mockHandler.handle.mockResolvedValue([]);

      await controller.getHourSuggestions(mockReq, mockRes);

      expect(mockHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: []
      });
    });

    it('should handle single suggestion', async () => {
      const mockSuggestions = [
        {
          dayOfWeek: 'Viernes',
          suggestedHours: ['16:00'],
          reason: 'Mejor horario del día'
        }
      ];

      mockHandler.handle.mockResolvedValue(mockSuggestions);

      await controller.getHourSuggestions(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockSuggestions
      });
    });

    it('should handle errors from handler', async () => {
      const error = new Error('Database connection failed');
      mockHandler.handle.mockRejectedValue(error);

      await controller.getHourSuggestions(mockReq, mockRes);

      expect(mockHandler.handle).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error interno al generar sugerencias de horarios',
        error: 'Database connection failed'
      });
    });

    it('should handle generic errors', async () => {
      mockHandler.handle.mockRejectedValue(new Error('Unknown error'));

      await controller.getHourSuggestions(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          message: 'Error interno al generar sugerencias de horarios'
        })
      );
    });

    it('should handle handler timeout errors', async () => {
      mockHandler.handle.mockRejectedValue(new Error('Request timeout'));

      await controller.getHourSuggestions(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error interno al generar sugerencias de horarios',
        error: 'Request timeout'
      });
    });

    it('should call handler without parameters', async () => {
      mockHandler.handle.mockResolvedValue([]);

      await controller.getHourSuggestions(mockReq, mockRes);

      expect(mockHandler.handle).toHaveBeenCalledWith();
      expect(mockHandler.handle).toHaveBeenCalledTimes(1);
    });

    it('should return suggestions with all required fields', async () => {
      const mockSuggestions = [
        {
          dayOfWeek: 'Sábado',
          suggestedHours: ['10:00', '11:00', '12:00'],
          reason: 'Fin de semana - alta disponibilidad',
          averageOccupancy: 35.5,
          confidence: 0.85
        }
      ];

      mockHandler.handle.mockResolvedValue(mockSuggestions);

      await controller.getHourSuggestions(mockReq, mockRes);

      const response = mockRes.json.mock.calls[0][0];
      expect(response.data).toEqual(mockSuggestions);
      expect(response.data[0].dayOfWeek).toBe('Sábado');
      expect(response.data[0].suggestedHours).toHaveLength(3);
    });

    it('should handle suggestions for all days of week', async () => {
      const mockSuggestions = [
        { dayOfWeek: 'Lunes', suggestedHours: ['08:00'], reason: 'Test' },
        { dayOfWeek: 'Martes', suggestedHours: ['09:00'], reason: 'Test' },
        { dayOfWeek: 'Miércoles', suggestedHours: ['10:00'], reason: 'Test' },
        { dayOfWeek: 'Jueves', suggestedHours: ['11:00'], reason: 'Test' },
        { dayOfWeek: 'Viernes', suggestedHours: ['12:00'], reason: 'Test' },
        { dayOfWeek: 'Sábado', suggestedHours: ['13:00'], reason: 'Test' },
        { dayOfWeek: 'Domingo', suggestedHours: ['14:00'], reason: 'Test' }
      ];

      mockHandler.handle.mockResolvedValue(mockSuggestions);

      await controller.getHourSuggestions(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockSuggestions
      });
      expect(mockSuggestions).toHaveLength(7);
    });

    it('should preserve suggestion data structure', async () => {
      const mockSuggestions = [
        {
          dayOfWeek: 'Lunes',
          suggestedHours: ['08:00', '09:00'],
          reason: 'Test reason',
          metadata: {
            historicalData: true,
            sampleSize: 100
          }
        }
      ];

      mockHandler.handle.mockResolvedValue(mockSuggestions);

      await controller.getHourSuggestions(mockReq, mockRes);

      const response = mockRes.json.mock.calls[0][0];
      expect(response.data[0]).toEqual(mockSuggestions[0]);
      expect(response.data[0].metadata).toBeDefined();
    });
  });

  describe('constructor', () => {
    it('should initialize with handler', () => {
      const testHandler = { handle: jest.fn() };
      const testController = new HourSuggestionsController(testHandler);

      expect(testController.getHourSuggestionsHandler).toBe(testHandler);
    });

    it('should be instance of HourSuggestionsController', () => {
      expect(controller).toBeInstanceOf(HourSuggestionsController);
    });

    it('should have getHourSuggestions method', () => {
      expect(typeof controller.getHourSuggestions).toBe('function');
    });
  });
});

