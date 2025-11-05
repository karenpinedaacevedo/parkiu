const logger = require('../../../../../utils/logger');

/**
 * Handler para obtener rango de fechas disponibles
 */
class GetAvailableDateRangeHandler {
  constructor(dailyStatsRepository) {
    this.dailyStatsRepository = dailyStatsRepository;
  }

  /**
   * Ejecutar query
   * @param {GetAvailableDateRangeQuery} query
   * @returns {Promise<Object>}
   */
  async handle(query) {
    try {
      logger.info('Obteniendo rango de fechas disponibles');
      const availableRange = await this.dailyStatsRepository.getAvailableDateRange();
      
      return availableRange;
    } catch (error) {
      logger.error('Error obteniendo rango de fechas:', error);
      throw new Error(`Error obteniendo rango de fechas: ${error.message}`);
    }
  }
}

module.exports = GetAvailableDateRangeHandler;
