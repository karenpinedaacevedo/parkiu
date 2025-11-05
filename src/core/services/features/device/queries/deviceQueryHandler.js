const logger = require('../../../../utils/logger');

/**
 * Handler centralizado para todas las Queries de Device
 * Delega la lógica al DeviceService (que ya está bien organizado)
 */
class DeviceQueryHandler {
  constructor(deviceService) {
    this.deviceService = deviceService;
  }

  /**
   * Obtener todos los dispositivos
   */
  async getAllDevices(filters = {}) {
    logger.info('📱 [DeviceQueryHandler] Obteniendo todos los dispositivos');
    return await this.deviceService.getAllDevices(filters);
  }

  /**
   * Obtener dispositivos con paginación
   */
  async getDevicesWithPagination(filters, page, limit) {
    logger.info('📱 [DeviceQueryHandler] Obteniendo dispositivos paginados');
    return await this.deviceService.getDevicesWithPagination(filters, page, limit);
  }

  /**
   * Buscar dispositivos
   */
  async searchDevices(searchTerm, filters) {
    logger.info('🔍 [DeviceQueryHandler] Buscando dispositivos');
    return await this.deviceService.searchDevices(searchTerm, filters);
  }

  /**
   * Obtener estadísticas de dispositivos
   */
  async getStatistics() {
    logger.info('📊 [DeviceQueryHandler] Obteniendo estadísticas');
    return await this.deviceService.getStatistics();
  }

  /**
   * Obtener cobertura de celdas
   */
  async getCellsCoverage() {
    logger.info('🏢 [DeviceQueryHandler] Obteniendo cobertura de celdas');
    return await this.deviceService.getCellsCoverage();
  }

  /**
   * Obtener cobertura de detección de dispositivo
   */
  async getDeviceDetectionCoverage(deviceId) {
    logger.info('🎯 [DeviceQueryHandler] Obteniendo cobertura de detección');
    return await this.deviceService.getDeviceDetectionCoverage(deviceId);
  }

  /**
   * Obtener información de dispositivo por token (autenticado)
   */
  async getMyInfo(deviceId) {
    logger.info('ℹ️ [DeviceQueryHandler] Obteniendo mi información');
    return await this.deviceService.getDeviceById(deviceId);
  }

  /**
   * Obtener configuración de dispositivo (autenticado)
   */
  async getMyConfiguration(deviceId) {
    logger.info('⚙️ [DeviceQueryHandler] Obteniendo mi configuración');
    return await this.deviceService.getDeviceConfiguration(deviceId);
  }

  /**
   * Obtener dispositivo por ID
   */
  async getDeviceById(deviceId) {
    logger.info('📱 [DeviceQueryHandler] Obteniendo dispositivo por ID');
    return await this.deviceService.getDeviceById(deviceId);
  }

  /**
   * Obtener configuración de dispositivo
   */
  async getDeviceConfiguration(deviceId) {
    logger.info('⚙️ [DeviceQueryHandler] Obteniendo configuración');
    return await this.deviceService.getDeviceConfiguration(deviceId);
  }

  /**
   * Obtener salud de dispositivo
   */
  async getDeviceHealth(deviceId) {
    logger.info('❤️ [DeviceQueryHandler] Obteniendo salud del dispositivo');
    return await this.deviceService.getDeviceHealth(deviceId);
  }

  /**
   * Obtener estado de tránsito (vehículos en movimiento)
   */
  async getTransitStatus() {
    logger.info('🚗 [DeviceQueryHandler] Obteniendo estado de tránsito');
    // Este usa el cache del controller
    return { transitCache: null }; // Se maneja en el controller
  }

  /**
   * Testear conexión de cámara
   */
  async testCameraConnection(deviceId) {
    logger.info('📷 [DeviceQueryHandler] Testeando conexión de cámara');
    return await this.deviceService.testCameraConnection(deviceId);
  }
}

module.exports = DeviceQueryHandler;

