const DeviceCommandController = require('../../../src/adapters/controllers/deviceCommandController');
const webSocketService = require('../../../src/infrastructure/websocket/websocketService');
const logger = require('../../../src/core/utils/logger');

jest.mock('../../../src/infrastructure/websocket/websocketService');
jest.mock('../../../src/core/utils/logger');

describe('DeviceCommandController', () => {
  let controller;
  let mockReq;
  let mockRes;
  let mockNext;

  beforeEach(() => {
    controller = new DeviceCommandController();

    mockReq = {
      params: {},
      body: {}
    };

    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };

    mockNext = jest.fn();

    jest.clearAllMocks();
  });

  describe('restartDevice', () => {
    it('should send restart command successfully', async () => {
      mockReq.params.id = 'device-123';
      webSocketService.isDeviceConnected.mockReturnValue(true);
      webSocketService.sendCommandToDevice.mockReturnValue('cmd-id-123');

      await controller.restartDevice(mockReq, mockRes, mockNext);

      expect(webSocketService.isDeviceConnected).toHaveBeenCalledWith('device-123');
      expect(webSocketService.sendCommandToDevice).toHaveBeenCalledWith('device-123', 'restart');
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Restart command sent successfully',
        commandId: 'cmd-id-123',
        deviceId: 'device-123'
      });
    });

    it('should return 400 if device not connected', async () => {
      mockReq.params.id = 'device-123';
      webSocketService.isDeviceConnected.mockReturnValue(false);

      await controller.restartDevice(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Device device-123 is not connected via WebSocket'
      });
    });

    it('should handle errors', async () => {
      mockReq.params.id = 'device-123';
      webSocketService.isDeviceConnected.mockImplementation(() => {
        throw new Error('Connection error');
      });

      await controller.restartDevice(mockReq, mockRes, mockNext);

      expect(logger.error).toHaveBeenCalled();
      expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('requestSnapshot', () => {
    it('should send snapshot request successfully', async () => {
      mockReq.params.id = 'device-123';
      webSocketService.isDeviceConnected.mockReturnValue(true);
      webSocketService.sendCommandToDevice.mockReturnValue('cmd-id-456');

      await controller.requestSnapshot(mockReq, mockRes, mockNext);

      expect(webSocketService.sendCommandToDevice).toHaveBeenCalledWith(
        'device-123',
        'take_snapshot'
      );
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Snapshot request sent successfully',
        commandId: 'cmd-id-456',
        deviceId: 'device-123'
      });
    });

    it('should return 400 if device not connected', async () => {
      mockReq.params.id = 'device-123';
      webSocketService.isDeviceConnected.mockReturnValue(false);

      await controller.requestSnapshot(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
    });
  });

  describe('forceDetection', () => {
    it('should send force detection command successfully', async () => {
      mockReq.params.id = 'device-123';
      webSocketService.isDeviceConnected.mockReturnValue(true);
      webSocketService.sendCommandToDevice.mockReturnValue('cmd-id-789');

      await controller.forceDetection(mockReq, mockRes, mockNext);

      expect(webSocketService.sendCommandToDevice).toHaveBeenCalledWith(
        'device-123',
        'force_detection'
      );
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Detection command sent successfully',
        commandId: 'cmd-id-789',
        deviceId: 'device-123'
      });
    });

    it('should return 400 if device not connected', async () => {
      mockReq.params.id = 'device-123';
      webSocketService.isDeviceConnected.mockReturnValue(false);

      await controller.forceDetection(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
    });
  });

  describe('startStream', () => {
    it('should start stream with default params', async () => {
      mockReq.params.id = 'device-123';
      mockReq.body = {};
      webSocketService.isDeviceConnected.mockReturnValue(true);
      webSocketService.sendCommandToDevice.mockReturnValue('cmd-id-stream');

      await controller.startStream(mockReq, mockRes, mockNext);

      expect(webSocketService.sendCommandToDevice).toHaveBeenCalledWith(
        'device-123',
        'start_stream',
        { fps: 5, quality: 'medium' }
      );
      expect(mockRes.status).toHaveBeenCalledWith(200);
    });

    it('should start stream with custom params', async () => {
      mockReq.params.id = 'device-123';
      mockReq.body = { fps: 10, quality: 'high' };
      webSocketService.isDeviceConnected.mockReturnValue(true);
      webSocketService.sendCommandToDevice.mockReturnValue('cmd-id-stream');

      await controller.startStream(mockReq, mockRes, mockNext);

      expect(webSocketService.sendCommandToDevice).toHaveBeenCalledWith(
        'device-123',
        'start_stream',
        { fps: 10, quality: 'high' }
      );
    });

    it('should return 400 if device not connected', async () => {
      mockReq.params.id = 'device-123';
      webSocketService.isDeviceConnected.mockReturnValue(false);

      await controller.startStream(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
    });
  });

  describe('stopStream', () => {
    it('should stop stream successfully', async () => {
      mockReq.params.id = 'device-123';
      webSocketService.isDeviceConnected.mockReturnValue(true);
      webSocketService.sendCommandToDevice.mockReturnValue('cmd-id-stop');

      await controller.stopStream(mockReq, mockRes, mockNext);

      expect(webSocketService.sendCommandToDevice).toHaveBeenCalledWith(
        'device-123',
        'stop_stream'
      );
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Stream stop command sent successfully',
        commandId: 'cmd-id-stop',
        deviceId: 'device-123'
      });
    });

    it('should return 400 if device not connected', async () => {
      mockReq.params.id = 'device-123';
      webSocketService.isDeviceConnected.mockReturnValue(false);

      await controller.stopStream(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
    });
  });

  describe('refreshConfig', () => {
    it('should send config refresh command successfully', async () => {
      mockReq.params.id = 'device-123';
      webSocketService.isDeviceConnected.mockReturnValue(true);
      webSocketService.sendCommandToDevice.mockReturnValue('cmd-id-refresh');

      await controller.refreshConfig(mockReq, mockRes, mockNext);

      expect(webSocketService.sendCommandToDevice).toHaveBeenCalledWith(
        'device-123',
        'refresh_config'
      );
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Config refresh command sent successfully',
        commandId: 'cmd-id-refresh',
        deviceId: 'device-123'
      });
    });

    it('should return 400 if device not connected', async () => {
      mockReq.params.id = 'device-123';
      webSocketService.isDeviceConnected.mockReturnValue(false);

      await controller.refreshConfig(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
    });
  });

  describe('sendCustomCommand', () => {
    it('should send custom command successfully', async () => {
      mockReq.params.id = 'device-123';
      mockReq.body = { command: 'custom_action', params: { option: 'value' } };
      webSocketService.isDeviceConnected.mockReturnValue(true);
      webSocketService.sendCommandToDevice.mockReturnValue('cmd-id-custom');

      await controller.sendCustomCommand(mockReq, mockRes, mockNext);

      expect(webSocketService.sendCommandToDevice).toHaveBeenCalledWith(
        'device-123',
        'custom_action',
        { option: 'value' }
      );
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Custom command sent successfully',
        commandId: 'cmd-id-custom',
        command: 'custom_action',
        deviceId: 'device-123'
      });
    });

    it('should return 400 if command is missing', async () => {
      mockReq.params.id = 'device-123';
      mockReq.body = {};

      await controller.sendCustomCommand(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Command is required'
      });
    });

    it('should return 400 if device not connected', async () => {
      mockReq.params.id = 'device-123';
      mockReq.body = { command: 'test' };
      webSocketService.isDeviceConnected.mockReturnValue(false);

      await controller.sendCustomCommand(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
    });
  });

  describe('getConnectedDevices', () => {
    it('should get connected devices stats successfully', async () => {
      const mockStats = {
        totalConnections: 5,
        connectedDevices: ['device-1', 'device-2', 'device-3'],
        timestamp: new Date()
      };

      webSocketService.getDeviceConnectionStats.mockReturnValue(mockStats);

      await controller.getConnectedDevices(mockReq, mockRes, mockNext);

      expect(webSocketService.getDeviceConnectionStats).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockStats
      });
    });

    it('should handle errors', async () => {
      webSocketService.getDeviceConnectionStats.mockImplementation(() => {
        throw new Error('Stats error');
      });

      await controller.getConnectedDevices(mockReq, mockRes, mockNext);

      expect(logger.error).toHaveBeenCalled();
      expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('checkConnectionStatus', () => {
    it('should check connection status successfully when connected', async () => {
      mockReq.params.id = 'device-123';
      webSocketService.isDeviceConnected.mockReturnValue(true);

      await controller.checkConnectionStatus(mockReq, mockRes, mockNext);

      expect(webSocketService.isDeviceConnected).toHaveBeenCalledWith('device-123');
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        deviceId: 'device-123',
        isConnected: true,
        timestamp: expect.any(Date)
      });
    });

    it('should check connection status successfully when not connected', async () => {
      mockReq.params.id = 'device-123';
      webSocketService.isDeviceConnected.mockReturnValue(false);

      await controller.checkConnectionStatus(mockReq, mockRes, mockNext);

      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        deviceId: 'device-123',
        isConnected: false,
        timestamp: expect.any(Date)
      });
    });

    it('should handle errors', async () => {
      mockReq.params.id = 'device-123';
      webSocketService.isDeviceConnected.mockImplementation(() => {
        throw new Error('Check error');
      });

      await controller.checkConnectionStatus(mockReq, mockRes, mockNext);

      expect(logger.error).toHaveBeenCalled();
      expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
    });
  });
});

