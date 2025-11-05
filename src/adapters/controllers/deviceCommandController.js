const webSocketService = require('../../infrastructure/websocket/websocketService');
const logger = require('../../core/utils/logger');

/**
 * Controller para enviar comandos en tiempo real a dispositivos IoT
 */
class DeviceCommandController {
  /**
   * POST /api/devices/:id/commands/restart
   * Reinicia un dispositivo
   */
  async restartDevice(req, res, next) {
    try {
      const { id: deviceId } = req.params;
      
      if (!webSocketService.isDeviceConnected(deviceId)) {
        return res.status(400).json({
          success: false,
          message: `Device ${deviceId} is not connected via WebSocket`
        });
      }

      const commandId = webSocketService.sendCommandToDevice(deviceId, 'restart');
      
      res.status(200).json({
        success: true,
        message: 'Restart command sent successfully',
        commandId,
        deviceId
      });
    } catch (error) {
      logger.error('Error sending restart command:', error);
      next(error);
    }
  }

  /**
   * POST /api/devices/:id/commands/snapshot
   * Solicita un snapshot de imagen al dispositivo
   */
  async requestSnapshot(req, res, next) {
    try {
      const { id: deviceId } = req.params;
      
      if (!webSocketService.isDeviceConnected(deviceId)) {
        return res.status(400).json({
          success: false,
          message: `Device ${deviceId} is not connected via WebSocket`
        });
      }

      const commandId = webSocketService.sendCommandToDevice(deviceId, 'take_snapshot');
      
      res.status(200).json({
        success: true,
        message: 'Snapshot request sent successfully',
        commandId,
        deviceId
      });
    } catch (error) {
      logger.error('Error requesting snapshot:', error);
      next(error);
    }
  }

  /**
   * POST /api/devices/:id/commands/detect
   * Fuerza una detección manual inmediata
   */
  async forceDetection(req, res, next) {
    try {
      const { id: deviceId } = req.params;
      
      if (!webSocketService.isDeviceConnected(deviceId)) {
        return res.status(400).json({
          success: false,
          message: `Device ${deviceId} is not connected via WebSocket`
        });
      }

      const commandId = webSocketService.sendCommandToDevice(deviceId, 'force_detection');
      
      res.status(200).json({
        success: true,
        message: 'Detection command sent successfully',
        commandId,
        deviceId
      });
    } catch (error) {
      logger.error('Error forcing detection:', error);
      next(error);
    }
  }

  /**
   * POST /api/devices/:id/commands/stream/start
   * Inicia streaming de video
   */
  async startStream(req, res, next) {
    try {
      const { id: deviceId } = req.params;
      const { fps = 5, quality = 'medium' } = req.body;
      
      if (!webSocketService.isDeviceConnected(deviceId)) {
        return res.status(400).json({
          success: false,
          message: `Device ${deviceId} is not connected via WebSocket`
        });
      }

      const commandId = webSocketService.sendCommandToDevice(deviceId, 'start_stream', {
        fps,
        quality
      });
      
      res.status(200).json({
        success: true,
        message: 'Stream start command sent successfully',
        commandId,
        deviceId
      });
    } catch (error) {
      logger.error('Error starting stream:', error);
      next(error);
    }
  }

  /**
   * POST /api/devices/:id/commands/stream/stop
   * Detiene streaming de video
   */
  async stopStream(req, res, next) {
    try {
      const { id: deviceId } = req.params;
      
      if (!webSocketService.isDeviceConnected(deviceId)) {
        return res.status(400).json({
          success: false,
          message: `Device ${deviceId} is not connected via WebSocket`
        });
      }

      const commandId = webSocketService.sendCommandToDevice(deviceId, 'stop_stream');
      
      res.status(200).json({
        success: true,
        message: 'Stream stop command sent successfully',
        commandId,
        deviceId
      });
    } catch (error) {
      logger.error('Error stopping stream:', error);
      next(error);
    }
  }

  /**
   * POST /api/devices/:id/commands/config/refresh
   * Solicita al dispositivo refrescar su configuración
   */
  async refreshConfig(req, res, next) {
    try {
      const { id: deviceId } = req.params;
      
      if (!webSocketService.isDeviceConnected(deviceId)) {
        return res.status(400).json({
          success: false,
          message: `Device ${deviceId} is not connected via WebSocket`
        });
      }

      const commandId = webSocketService.sendCommandToDevice(deviceId, 'refresh_config');
      
      res.status(200).json({
        success: true,
        message: 'Config refresh command sent successfully',
        commandId,
        deviceId
      });
    } catch (error) {
      logger.error('Error refreshing config:', error);
      next(error);
    }
  }

  /**
   * POST /api/devices/:id/commands/custom
   * Envía un comando personalizado al dispositivo
   */
  async sendCustomCommand(req, res, next) {
    try {
      const { id: deviceId } = req.params;
      const { command, params = {} } = req.body;
      
      if (!command) {
        return res.status(400).json({
          success: false,
          message: 'Command is required'
        });
      }

      if (!webSocketService.isDeviceConnected(deviceId)) {
        return res.status(400).json({
          success: false,
          message: `Device ${deviceId} is not connected via WebSocket`
        });
      }

      const commandId = webSocketService.sendCommandToDevice(deviceId, command, params);
      
      res.status(200).json({
        success: true,
        message: 'Custom command sent successfully',
        commandId,
        command,
        deviceId
      });
    } catch (error) {
      logger.error('Error sending custom command:', error);
      next(error);
    }
  }

  /**
   * GET /api/devices/connected
   * Obtiene lista de dispositivos conectados vía WebSocket
   */
  async getConnectedDevices(req, res, next) {
    try {
      const stats = webSocketService.getDeviceConnectionStats();
      
      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      logger.error('Error getting connected devices:', error);
      next(error);
    }
  }

  /**
   * GET /api/devices/:id/connection-status
   * Verifica si un dispositivo está conectado
   */
  async checkConnectionStatus(req, res, next) {
    try {
      const { id: deviceId } = req.params;
      const isConnected = webSocketService.isDeviceConnected(deviceId);
      
      res.status(200).json({
        success: true,
        deviceId,
        isConnected,
        timestamp: new Date()
      });
    } catch (error) {
      logger.error('Error checking connection status:', error);
      next(error);
    }
  }
}

module.exports = DeviceCommandController;





