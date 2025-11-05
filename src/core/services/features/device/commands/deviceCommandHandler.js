const logger = require('../../../../utils/logger');

/**
 * Handler centralizado para todos los Commands de Device
 * Delega la lógica al DeviceService (que ya está bien organizado)
 */
class DeviceCommandHandler {
  constructor(deviceService) {
    this.deviceService = deviceService;
  }

  /**
   * Registrar nuevo dispositivo
   */
  async registerDevice(data, createdBy) {
    logger.info('📱 [DeviceCommandHandler] Registrando dispositivo');
    return await this.deviceService.registerDevice(data, createdBy);
  }

  /**
   * Actualizar dispositivo
   */
  async updateDevice(deviceId, updates, updatedBy) {
    logger.info('✏️ [DeviceCommandHandler] Actualizando dispositivo');
    return await this.deviceService.updateDevice(deviceId, updates, updatedBy);
  }

  /**
   * Actualizar configuración de dispositivo
   */
  async updateConfiguration(deviceId, configuration, updatedBy) {
    logger.info('⚙️ [DeviceCommandHandler] Actualizando configuración');
    return await this.deviceService.updateConfiguration(deviceId, configuration, updatedBy);
  }

  /**
   * Actualizar estado de dispositivo
   */
  async updateStatus(deviceId, status, updatedBy) {
    logger.info('🔄 [DeviceCommandHandler] Actualizando estado');
    return await this.deviceService.updateStatus(deviceId, status, updatedBy);
  }

  /**
   * Asignar celdas a dispositivo
   */
  async assignCells(deviceId, cellIds, assignedBy) {
    logger.info('🏢 [DeviceCommandHandler] Asignando celdas');
    return await this.deviceService.assignCells(deviceId, cellIds, assignedBy);
  }

  /**
   * Registrar heartbeat
   */
  async recordHeartbeat(deviceId, heartbeatData) {
    logger.info('💓 [DeviceCommandHandler] Registrando heartbeat');
    return await this.deviceService.recordHeartbeat(deviceId, heartbeatData);
  }

  /**
   * Procesar resultados de detección
   */
  async processDetectionResults(deviceId, detectionData) {
    logger.info('🎯 [DeviceCommandHandler] Procesando detección');
    return await this.deviceService.processDetectionResults(deviceId, detectionData);
  }

  /**
   * Reportar error
   */
  async reportError(deviceId, errorData) {
    logger.info('❌ [DeviceCommandHandler] Reportando error');
    return await this.deviceService.reportError(deviceId, errorData);
  }

  /**
   * Regenerar token
   */
  async regenerateToken(deviceId) {
    logger.info('🔑 [DeviceCommandHandler] Regenerando token');
    return await this.deviceService.regenerateToken(deviceId);
  }

  /**
   * Desactivar dispositivo
   */
  async deactivateDevice(deviceId, deactivatedBy) {
    logger.info('⏸️ [DeviceCommandHandler] Desactivando dispositivo');
    return await this.deviceService.deactivateDevice(deviceId, deactivatedBy);
  }

  /**
   * Activar dispositivo
   */
  async activateDevice(deviceId, activatedBy) {
    logger.info('▶️ [DeviceCommandHandler] Activando dispositivo');
    return await this.deviceService.activateDevice(deviceId, activatedBy);
  }

  /**
   * Eliminar dispositivo
   */
  async deleteDevice(deviceId, deletedBy) {
    logger.info('🗑️  [DeviceCommandHandler] Eliminando dispositivo');
    return await this.deviceService.deleteDevice(deviceId, deletedBy);
  }
}

module.exports = DeviceCommandHandler;

