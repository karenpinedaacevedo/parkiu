const logger = require('../../../../../utils/logger');

/**
 * Handler para obtener la configuración actual de alertas automáticas
 */
class GetAlertConfigurationHandler {
  constructor(alertConfigurationRepository) {
    this.alertConfigurationRepository = alertConfigurationRepository;
  }

  async handle(query) {
    try {
      logger.info('📋 [GetAlertConfigurationHandler] Obteniendo configuración de alertas');
      
      const config = await this.alertConfigurationRepository.getConfiguration();
      
      if (!config) {
        logger.warn('⚠️ [GetAlertConfigurationHandler] No se encontró configuración, usando valores por defecto');
        return {
          monitoringEnabled: true,
          intervalMinutes: 5,
          occupancyThreshold: 90,
          normalOccupancyThreshold: 80,
          lastModifiedBy: 'system',
          lastModifiedDate: new Date()
        };
      }
      
      logger.info('✅ [GetAlertConfigurationHandler] Configuración obtenida');
      return {
        monitoringEnabled: config.monitoringEnabled,
        intervalMinutes: config.intervalMinutes,
        occupancyThreshold: config.occupancyThreshold,
        normalOccupancyThreshold: config.normalOccupancyThreshold,
        lastModifiedBy: config.lastModifiedBy,
        lastModifiedDate: config.lastModifiedDate
      };
    } catch (error) {
      logger.error('❌ [GetAlertConfigurationHandler] Error obteniendo configuración:', error);
      throw new Error(`Error obteniendo configuración de alertas: ${error.message}`);
    }
  }
}

module.exports = GetAlertConfigurationHandler;

