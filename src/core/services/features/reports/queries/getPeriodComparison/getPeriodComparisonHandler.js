const logger = require('../../../../../utils/logger');

/**
 * Handler para comparar dos períodos de tiempo
 */
class GetPeriodComparisonHandler {
  constructor(historicalRecordRepository, userRepository) {
    this.historicalRecordRepository = historicalRecordRepository;
    this.userRepository = userRepository;
  }

  /**
   * Calcular fechas según el período
   * @param {string} periodo
   * @returns {{fechaInicio: Date, fechaFin: Date}}
   */
  calcularFechas(periodo) {
    const fechaFin = new Date();
    const fechaInicio = new Date();
    
    switch(periodo) {
      case 'today':
        fechaInicio.setHours(0, 0, 0, 0);
        break;
      case 'yesterday':
        fechaInicio.setDate(fechaInicio.getDate() - 1);
        fechaInicio.setHours(0, 0, 0, 0);
        fechaFin.setDate(fechaFin.getDate() - 1);
        fechaFin.setHours(23, 59, 59, 999);
        break;
      case 'week':
        fechaInicio.setDate(fechaInicio.getDate() - 7);
        break;
      case 'month':
        fechaInicio.setMonth(fechaInicio.getMonth() - 1);
        break;
      default:
        fechaInicio.setHours(0, 0, 0, 0);
    }
    
    return { fechaInicio, fechaFin };
  }

  /**
   * Calcular cambio porcentual
   * @param {number} actual
   * @param {number} anterior
   * @returns {{actual: number, anterior: number, cambio: number}}
   */
  calcularCambio(actual, anterior) {
    const cambio = actual - anterior;
    const porcentaje = anterior > 0 ? Math.round((cambio / anterior) * 100) : 0;
    return { actual, anterior, cambio: porcentaje };
  }

  /**
   * Ejecutar query
   * @param {GetPeriodComparisonQuery} query
   * @returns {Promise<Object>}
   */
  async handle(query) {
    try {
      logger.info(`Comparando períodos: ${query.periodo1} vs ${query.periodo2}`);
      
      const { fechaInicio: inicio1, fechaFin: fin1 } = this.calcularFechas(query.periodo1);
      const { fechaInicio: inicio2, fechaFin: fin2 } = this.calcularFechas(query.periodo2);
      
      // Obtener datos del período 1 desde repositories
      const reservas1 = await this.historicalRecordRepository.getByDateRange(inicio1, fin1);
      const usuarios1 = await this.userRepository.getCreatedBetween(inicio1, fin1);
      
      // Obtener datos del período 2 desde repositories
      const reservas2 = await this.historicalRecordRepository.getByDateRange(inicio2, fin2);
      const usuarios2 = await this.userRepository.getCreatedBetween(inicio2, fin2);
      
      const comparacion = {
        ocupacion: this.calcularCambio(
          reservas1.length,
          reservas2.length
        ),
        usuarios: this.calcularCambio(
          usuarios1.length,
          usuarios2.length
        ),
        reservas: this.calcularCambio(
          reservas1.filter(r => r.status === 'completed').length,
          reservas2.filter(r => r.status === 'completed').length
        ),
        ingresos: this.calcularCambio(
          reservas1.length * 5000,
          reservas2.length * 5000
        )
      };
      
      logger.info('Comparación de períodos completada');
      return comparacion;
    } catch (error) {
      logger.error('Error obteniendo comparación de períodos:', error);
      throw new Error(`Error obteniendo comparación de períodos: ${error.message}`);
    }
  }
}

module.exports = GetPeriodComparisonHandler;

