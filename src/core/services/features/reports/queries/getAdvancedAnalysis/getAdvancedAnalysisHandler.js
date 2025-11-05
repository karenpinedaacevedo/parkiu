const logger = require('../../../../../utils/logger');

/**
 * Handler para obtener análisis avanzado del sistema
 */
class GetAdvancedAnalysisHandler {
  constructor(parkingCellRepository) {
    this.parkingCellRepository = parkingCellRepository;
  }

  /**
   * Ejecutar query
   * @param {GetAdvancedAnalysisQuery} query
   * @returns {Promise<Object>}
   */
  async handle(query) {
    try {
      logger.info('Obteniendo análisis avanzado completo');
      
      // Obtener datos del sistema desde repository
      const celdas = await this.parkingCellRepository.getAll({});
      const totalCeldas = celdas.length;
      const celdasOcupadas = celdas.filter(c => c.state === 'ocupado').length;
      const celdasInhabilitadas = celdas.filter(c => c.state === 'inhabilitado').length;
      const ocupacionActual = totalCeldas > 0 ? Math.round((celdasOcupadas / totalCeldas) * 100) : 0;
      
      // Generar predicciones para los próximos 7 días
      const predicciones = {
        ocupacionFutura: [],
        tendencias: {
          ocupacion: 2, // 2% crecimiento
          usuarios: 3, // 3% crecimiento
          reservas: 2.5 // 2.5% crecimiento
        }
      };
      
      for (let i = 0; i < 7; i++) {
        predicciones.ocupacionFutura.push(
          Math.min(100, Math.round(ocupacionActual * (1 + (i * 0.02)) + (Math.random() * 5 - 2.5)))
        );
      }
      
      // Recomendaciones simplificadas (Parqueadero Institucional Gratuito)
      const recomendaciones = {
        optimizacion: [
          'Implementar sistema de reservas por turnos para gestionar demanda',
          'Optimizar notificaciones a usuarios de la comunidad institucional'
        ],
        mantenimiento: celdasInhabilitadas > 0 
          ? [`Atender ${celdasInhabilitadas} celdas inhabilitadas`]
          : ['Sistema en buen estado'],
        expansion: ocupacionActual > 80 
          ? ['Considerar expansión del parqueadero para satisfacer la demanda institucional']
          : ['Capacidad actual es suficiente para la comunidad']
      };
      
      // Alertas
      const alertas = {
        criticas: celdasInhabilitadas,
        advertencias: ocupacionActual > 85 ? 1 : 0,
        informativas: 2
      };
      
      const analisis = {
        predicciones,
        recomendaciones,
        alertas
      };
      
      logger.info('Análisis avanzado generado');
      
      return analisis;
    } catch (error) {
      logger.error('Error obteniendo análisis avanzado:', error);
      throw new Error(`Error obteniendo análisis avanzado: ${error.message}`);
    }
  }
}

module.exports = GetAdvancedAnalysisHandler;

