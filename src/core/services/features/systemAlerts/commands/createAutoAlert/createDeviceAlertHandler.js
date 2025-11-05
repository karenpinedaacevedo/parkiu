const logger = require('../../../../../utils/logger');

/**
 * Handler para crear alertas automáticas relacionadas con dispositivos
 */
class CreateDeviceAlertHandler {
  constructor(systemAlertRepository) {
    this.systemAlertRepository = systemAlertRepository;
  }

  /**
   * Crea una alerta cuando un dispositivo se desconecta
   */
  async createDeviceOfflineAlert(deviceId, deviceName, lastSeen) {
    logger.warn(`🔴 [CreateDeviceAlertHandler] Dispositivo offline: ${deviceId}`);
    
    const alertData = {
      type: 'error',
      priority: 'high',
      message: `Dispositivo ${deviceName} (${deviceId}) está desconectado`,
      metadata: {
        type: 'device_offline',
        deviceId,
        deviceName,
        lastSeen,
        timestamp: new Date().toISOString()
      },
      isActive: true,
      expiresAt: null, // No expira hasta que se resuelva manualmente
      createdBy: 'system_auto'
    };

    const alert = await this.systemAlertRepository.create(alertData);
    logger.info(`✅ [CreateDeviceAlertHandler] Alerta de dispositivo offline creada:`, alert._id);
    return alert;
  }

  /**
   * Crea una alerta cuando un dispositivo se vuelve a conectar
   */
  async createDeviceOnlineAlert(deviceId, deviceName) {
    logger.info(`🟢 [CreateDeviceAlertHandler] Dispositivo online: ${deviceId}`);
    
    const alertData = {
      type: 'success',
      priority: 'low',
      message: `Dispositivo ${deviceName} (${deviceId}) se ha reconectado`,
      metadata: {
        type: 'device_online',
        deviceId,
        deviceName,
        timestamp: new Date().toISOString()
      },
      isActive: true,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // Expira en 24h
      createdBy: 'system_auto'
    };

    const alert = await this.systemAlertRepository.create(alertData);
    logger.info(`✅ [CreateDeviceAlertHandler] Alerta de dispositivo online creada:`, alert._id);
    return alert;
  }

  /**
   * Crea una alerta cuando hay un error en la detección
   */
  async createDetectionErrorAlert(deviceId, deviceName, errorMessage) {
    logger.error(`❌ [CreateDeviceAlertHandler] Error de detección en ${deviceId}:`, errorMessage);
    
    const alertData = {
      type: 'error',
      priority: 'medium',
      message: `Error en módulo de detección del dispositivo ${deviceName}: ${errorMessage}`,
      metadata: {
        type: 'detection_error',
        deviceId,
        deviceName,
        errorMessage,
        timestamp: new Date().toISOString()
      },
      isActive: true,
      expiresAt: null,
      createdBy: 'system_auto'
    };

    const alert = await this.systemAlertRepository.create(alertData);
    logger.info(`✅ [CreateDeviceAlertHandler] Alerta de error de detección creada:`, alert._id);
    return alert;
  }

  /**
   * Crea una alerta cuando la confianza de detección es baja
   */
  async createLowConfidenceAlert(deviceId, deviceName, cellId, confidence, threshold) {
    logger.warn(`⚠️ [CreateDeviceAlertHandler] Baja confianza en ${deviceId} celda ${cellId}: ${confidence}`);
    
    const alertData = {
      type: 'warning',
      priority: 'low',
      message: `Baja confianza de detección en celda ${cellId} del dispositivo ${deviceName} (${(confidence * 100).toFixed(1)}% < ${(threshold * 100)}%)`,
      metadata: {
        type: 'low_confidence',
        deviceId,
        deviceName,
        cellId,
        confidence,
        threshold,
        timestamp: new Date().toISOString()
      },
      isActive: true,
      expiresAt: new Date(Date.now() + 6 * 60 * 60 * 1000), // Expira en 6h
      createdBy: 'system_auto'
    };

    const alert = await this.systemAlertRepository.create(alertData);
    logger.info(`✅ [CreateDeviceAlertHandler] Alerta de baja confianza creada:`, alert._id);
    return alert;
  }
}

module.exports = CreateDeviceAlertHandler;

