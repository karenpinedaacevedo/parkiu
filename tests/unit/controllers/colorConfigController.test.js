const ColorConfigController = require('../../../src/adapters/controllers/colorConfigController');

jest.mock('../../../src/core/utils/logger');

describe('ColorConfigController', () => {
  let controller;
  let mockGetHandler;
  let mockUpdateHandler;
  let mockResetHandler;
  let mockReq, mockRes;

  beforeEach(() => {
    mockGetHandler = { handle: jest.fn() };
    mockUpdateHandler = { handle: jest.fn() };
    mockResetHandler = { handle: jest.fn() };
    
    controller = new ColorConfigController(
      mockGetHandler,
      mockUpdateHandler,
      mockResetHandler
    );

    mockReq = {
      body: {},
      user: { id: 'user-123' }
    };

    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };

    jest.clearAllMocks();
  });

  describe('getActiveColorConfig', () => {
    it('should get active color config successfully', async () => {
      const config = {
        _id: 'config-123',
        colors: { disponible: { hex: '#22c55e' } }
      };

      mockGetHandler.handle.mockResolvedValue(config);

      await controller.getActiveColorConfig(mockReq, mockRes);

      expect(mockGetHandler.handle).toHaveBeenCalledTimes(1);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: config
      });
    });

    it('should handle errors', async () => {
      mockGetHandler.handle.mockRejectedValue(new Error('DB Error'));

      await controller.getActiveColorConfig(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          message: 'Error al obtener la configuración de colores'
        })
      );
    });
  });

  describe('updateColorConfig', () => {
    it('should update color config successfully', async () => {
      const updatedConfig = {
        _id: 'config-123',
        colors: { ocupada: { hex: '#ef4444' } }
      };

      mockReq.body = { colors: { ocupada: { hex: '#ef4444' } } };
      mockUpdateHandler.handle.mockResolvedValue(updatedConfig);

      await controller.updateColorConfig(mockReq, mockRes);

      expect(mockUpdateHandler.handle).toHaveBeenCalledTimes(1);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Configuración de colores actualizada exitosamente',
        data: updatedConfig
      });
    });

    it('should handle errors', async () => {
      mockReq.body = { colors: {} };
      mockUpdateHandler.handle.mockRejectedValue(new Error('Validation Error'));

      await controller.updateColorConfig(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(expect.any(Number));
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({ success: false })
      );
    });
  });

  describe('resetColorConfig', () => {
    it('should reset color config successfully', async () => {
      const defaultConfig = {
        _id: 'config-123',
        colors: { disponible: { hex: '#22c55e' } }
      };

      mockResetHandler.handle.mockResolvedValue(defaultConfig);

      await controller.resetColorConfig(mockReq, mockRes);

      expect(mockResetHandler.handle).toHaveBeenCalledTimes(1);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Configuración de colores restablecida a valores por defecto',
        data: defaultConfig
      });
    });

    it('should handle errors', async () => {
      mockResetHandler.handle.mockRejectedValue(new Error('DB Error'));

      await controller.resetColorConfig(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });
});

