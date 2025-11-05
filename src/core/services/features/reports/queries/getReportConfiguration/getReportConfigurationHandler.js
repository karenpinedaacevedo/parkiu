const logger = require('../../../../../utils/logger');

/**
 * Handler para obtener la configuración de reportes
 */
class GetReportConfigurationHandler {
  constructor(reportConfigurationRepository) {
    this.reportConfigurationRepository = reportConfigurationRepository;
  }

  /**
   * Ejecutar query para obtener la configuración activa
   */
  async execute() {
    try {
      logger.info('Obteniendo configuración de reportes activa');
      
      let config = await this.reportConfigurationRepository.getActiveConfiguration();
      
      // Si no existe configuración, crear una por defecto
      if (!config) {
        logger.warn('No se encontró configuración activa, creando una por defecto');
        config = await this.reportConfigurationRepository.seedDefaultConfiguration();
      }
      
      return config;
    } catch (error) {
      logger.error('Error en GetReportConfigurationHandler:', error);
      throw error;
    }
  }
}

module.exports = GetReportConfigurationHandler;

