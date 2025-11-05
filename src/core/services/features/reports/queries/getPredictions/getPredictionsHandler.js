const logger = require('../../../../../utils/logger');

/**
 * Handler para obtener predicciones del sistema usando ML (ARIMA)
 */
class GetPredictionsHandler {
  constructor(predictionService) {
    this.predictionService = predictionService;
  }

  /**
   * Ejecutar query
   * @param {GetPredictionsQuery} query
   * @returns {Promise<Object>}
   */
  async handle(query) {
    try {
      logger.info(`Obteniendo predicciones del sistema con ARIMA para ${query.dias} días`);
      
      // ✅ Usar servicio de predicción (ya existe y usa repositories)
      const predicciones = await this.predictionService.getPredictions(query.dias);
      
      logger.info('Predicciones generadas:', {
        dias: query.dias,
        ocupacionPromedio: Math.round(predicciones.ocupacion.reduce((a, b) => a + b, 0) / query.dias),
        tendencia: predicciones.ocupacion[query.dias - 1] > predicciones.ocupacion[0] ? 'creciente' : 'decreciente'
      });
      
      return predicciones;
    } catch (error) {
      logger.error('Error obteniendo predicciones:', error);
      throw new Error(`Error obteniendo predicciones: ${error.message}`);
    }
  }
}

module.exports = GetPredictionsHandler;

