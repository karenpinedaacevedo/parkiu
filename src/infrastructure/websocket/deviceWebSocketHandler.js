const logger = require('../../core/utils/logger');
const DeviceService = require('../../core/services/deviceService');

/**
 * Manejador de WebSocket para dispositivos IoT
 * Gestiona conexiones bidireccionales en tiempo real
 */
class DeviceWebSocketHandler {
  constructor(io) {
    this.io = io;
    this.deviceService = new DeviceService(io);
    
    // Namespace específico para dispositivos
    this.deviceNamespace = io.of('/devices');
    
    // Map para tracking de conexiones activas
    this.activeConnections = new Map(); // deviceId -> socket
    
    this.setupDeviceNamespace();
  }

  /**
   * Configura el namespace de dispositivos con autenticación
   */
  setupDeviceNamespace() {
    this.deviceNamespace.use(async (socket, next) => {
      try {
        const token = socket.handshake.auth.token || socket.handshake.query.token;
        
        if (!token) {
          return next(new Error('Authentication token required'));
        }

        // Verificar token JWT del dispositivo
        const decoded = this.deviceService.verifyDeviceToken(token);
        
        // Obtener información del dispositivo
        const device = await this.deviceService.getDeviceByDeviceId(decoded.deviceId);
        
        if (!device) {
          return next(new Error('Device not found'));
        }

        if (!device.isActive) {
          return next(new Error('Device is not active'));
        }

        // Adjuntar información del dispositivo al socket
        socket.device = device;
        socket.deviceId = device.deviceId;
        
        logger.info(`🔌 Device authenticated via WebSocket: ${device.deviceId}`);
        next();
      } catch (error) {
        logger.error('WebSocket authentication failed:', error.message);
        next(new Error('Invalid or expired token'));
      }
    });

    this.deviceNamespace.on('connection', (socket) => {
      this.handleDeviceConnection(socket);
    });
  }

  /**
   * Maneja nueva conexión de dispositivo
   */
  handleDeviceConnection(socket) {
    const { deviceId, device } = socket;
    
    logger.info(`✅ Device connected via WebSocket: ${deviceId}`);
    
    // Unir al room específico del dispositivo
    socket.join(`device:${deviceId}`);
    
    // Registrar conexión activa
    this.activeConnections.set(deviceId, socket);
    
    // Actualizar estado a 'online'
    this.deviceService.updateDeviceStatus(deviceId, 'online')
      .catch(err => logger.error('Error updating device status:', err));

    // === LISTENERS DE EVENTOS DEL DISPOSITIVO ===
    
    // 1. Heartbeat con métricas
    socket.on('heartbeat', (data) => this.handleHeartbeat(socket, data));
    
    // 2. Resultados de detección
    socket.on('detection_results', (data) => this.handleDetectionResults(socket, data));
    
    // 3. Logs del dispositivo
    socket.on('device_log', (data) => this.handleDeviceLog(socket, data));
    
    // 4. Métricas del sistema (CPU, RAM, temperatura)
    socket.on('system_metrics', (data) => this.handleSystemMetrics(socket, data));
    
    // 5. Error del dispositivo
    socket.on('device_error', (data) => this.handleDeviceError(socket, data));
    
    // 6. Respuesta a comandos
    socket.on('command_response', (data) => this.handleCommandResponse(socket, data));
    
    // 7. Frame de imagen/video
    socket.on('frame_stream', (data) => this.handleFrameStream(socket, data));
    
    // 8. Snapshot de imagen
    socket.on('snapshot', (data) => this.handleSnapshot(socket, data));

    // === EVENTOS DE DESCONEXIÓN ===
    
    socket.on('disconnect', (reason) => {
      this.handleDeviceDisconnection(socket, reason);
    });

    socket.on('error', (error) => {
      logger.error(`WebSocket error for device ${deviceId}:`, error);
    });

    // Enviar confirmación de conexión
    socket.emit('connected', {
      message: 'Successfully connected to Parkiu server',
      deviceId,
      serverTime: new Date().toISOString(),
      configuration: device.configuration
    });
  }

  /**
   * Maneja heartbeat con métricas del dispositivo
   */
  async handleHeartbeat(socket, data) {
    const { deviceId } = socket;
    
    try {
      await this.deviceService.recordHeartbeat(deviceId, {
        uptime: data.uptime,
        status: data.status || 'online'
      });

      // Broadcast a admins suscritos
      this.broadcastToAdmins(`device:${deviceId}`, 'device_heartbeat', {
        deviceId,
        ...data,
        timestamp: new Date()
      });

      // Confirmar recepción
      socket.emit('heartbeat_ack', {
        received: true,
        serverTime: new Date().toISOString()
      });
    } catch (error) {
      logger.error(`Error processing heartbeat from ${deviceId}:`, error);
    }
  }

  /**
   * Maneja resultados de detección
   */
  async handleDetectionResults(socket, data) {
    const { deviceId } = socket;
    
    try {
      logger.info(`📊 Detection results from ${deviceId}: ${Object.keys(data.results || {}).length} cells`);
      
      await this.deviceService.processDetectionResults(deviceId, data.results);

      // Broadcast a admins
      this.broadcastToAdmins(`device:${deviceId}`, 'device_detection', {
        deviceId,
        results: data.results,
        timestamp: data.timestamp || new Date()
      });

      socket.emit('detection_ack', { received: true });
    } catch (error) {
      logger.error(`Error processing detection from ${deviceId}:`, error);
      socket.emit('detection_error', { error: error.message });
    }
  }

  /**
   * Maneja logs del dispositivo
   */
  handleDeviceLog(socket, data) {
    const { deviceId } = socket;
    
    logger.info(`📝 Log from ${deviceId}: [${data.level}] ${data.message}`);

    // Broadcast a admins suscritos
    this.broadcastToAdmins(`device:${deviceId}`, 'device_log', {
      deviceId,
      level: data.level,
      message: data.message,
      timestamp: data.timestamp || new Date()
    });
  }

  /**
   * Maneja métricas del sistema
   */
  handleSystemMetrics(socket, data) {
    const { deviceId } = socket;

    // Broadcast a admins suscritos
    this.broadcastToAdmins(`device:${deviceId}`, 'device_metrics', {
      deviceId,
      cpu: data.cpu,
      memory: data.memory,
      temperature: data.temperature,
      disk: data.disk,
      timestamp: data.timestamp || new Date()
    });
  }

  /**
   * Maneja errores del dispositivo
   */
  async handleDeviceError(socket, data) {
    const { deviceId } = socket;
    
    logger.error(`❌ Error from device ${deviceId}:`, data);

    try {
      await this.deviceService.reportError(deviceId, {
        type: data.type,
        message: data.message,
        stack: data.stack
      });

      // Broadcast a admins
      this.broadcastToAdmins(`device:${deviceId}`, 'device_error', {
        deviceId,
        ...data,
        timestamp: new Date()
      });
    } catch (error) {
      logger.error('Error recording device error:', error);
    }
  }

  /**
   * Maneja respuesta a comandos enviados
   */
  handleCommandResponse(socket, data) {
    const { deviceId } = socket;
    
    logger.info(`📨 Command response from ${deviceId}:`, data);

    // Reenviar respuesta al admin que envió el comando
    this.broadcastToAdmins(`device:${deviceId}`, 'command_response', {
      deviceId,
      commandId: data.commandId,
      success: data.success,
      result: data.result,
      error: data.error,
      timestamp: new Date()
    });
  }

  /**
   * Maneja stream de frames (video en vivo)
   */
  handleFrameStream(socket, data) {
    const { deviceId } = socket;

    // Log cada 30 frames para no saturar
    if (data.frameNumber % 30 === 0) {
      logger.info(`📹 Broadcasting frame ${data.frameNumber} from ${deviceId} to room device:${deviceId}`);
    }

    // Broadcast frame a admins suscritos al stream
    this.broadcastToAdmins(`device:${deviceId}`, 'device_frame', {
      deviceId,
      frame: data.frame, // Base64 o buffer
      frameNumber: data.frameNumber,
      timestamp: new Date()
    });
  }

  /**
   * Maneja snapshot de imagen
   */
  handleSnapshot(socket, data) {
    const { deviceId } = socket;
    
    logger.info(`📸 Snapshot received from ${deviceId}`);

    // Broadcast a admins
    this.broadcastToAdmins(`device:${deviceId}`, 'device_snapshot', {
      deviceId,
      image: data.image, // Base64
      timestamp: data.timestamp || new Date()
    });
  }

  /**
   * Maneja desconexión del dispositivo
   */
  async handleDeviceDisconnection(socket, reason) {
    const { deviceId } = socket;
    
    logger.warn(`❌ Device disconnected: ${deviceId} (reason: ${reason})`);
    
    // Remover de conexiones activas
    this.activeConnections.delete(deviceId);
    
    // Actualizar estado
    try {
      await this.deviceService.updateDeviceStatus(deviceId, 'offline');
    } catch (error) {
      logger.error('Error updating device status on disconnect:', error);
    }

    // Notificar a admins
    this.broadcastToAdmins(`device:${deviceId}`, 'device_disconnected', {
      deviceId,
      reason,
      timestamp: new Date()
    });
  }

  /**
   * Envía comando a un dispositivo específico
   */
  sendCommandToDevice(deviceId, command, params = {}) {
    const socket = this.activeConnections.get(deviceId);
    
    if (!socket) {
      throw new Error(`Device ${deviceId} is not connected via WebSocket`);
    }

    const commandId = `cmd_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    logger.info(`🚀 Sending command to ${deviceId}:`, command);

    socket.emit('command', {
      commandId,
      command,
      params,
      timestamp: new Date().toISOString()
    });

    return commandId;
  }

  /**
   * Broadcast a todos los admins suscritos a un device room
   */
  broadcastToAdmins(room, event, data) {
    // Broadcast al namespace principal (admins)
    this.io.to(room).emit(event, data);
  }

  /**
   * Obtiene lista de dispositivos conectados
   */
  getConnectedDevices() {
    return Array.from(this.activeConnections.keys());
  }

  /**
   * Verifica si un dispositivo está conectado
   */
  isDeviceConnected(deviceId) {
    return this.activeConnections.has(deviceId);
  }

  /**
   * Obtiene métricas de conexiones
   */
  getConnectionStats() {
    return {
      totalConnected: this.activeConnections.size,
      devices: this.getConnectedDevices(),
      timestamp: new Date()
    };
  }
}

module.exports = DeviceWebSocketHandler;

