const logger = require('../../../../../utils/logger');

/**
 * Handler para obtener métricas en tiempo real del sistema
 */
class GetRealtimeMetricsHandler {
  constructor(parkingCellRepository, userRepository, historicalRecordRepository) {
    this.parkingCellRepository = parkingCellRepository;
    this.userRepository = userRepository;
    this.historicalRecordRepository = historicalRecordRepository;
  }

  /**
   * Ejecutar query
   * @param {GetRealtimeMetricsQuery} query
   * @returns {Promise<Object>}
   */
  async handle(query) {
    try {
      logger.info('Obteniendo métricas en tiempo real');
      
      let ocupacionActual = 0;
      let usuariosConectados = 0;
      let reservasActivas = 0;
      
      try {
        // ✅ Obtener ocupación actual desde repository
        const celdas = await this.parkingCellRepository.getAll({});
        const totalCeldas = celdas.length;
        const celdasOcupadas = celdas.filter(celda => celda.state === 'ocupado').length;
        ocupacionActual = totalCeldas > 0 ? Math.round((celdasOcupadas / totalCeldas) * 100) : 0;
        
        // ✅ Obtener usuarios activos desde repository
        const usuarios = await this.userRepository.getActiveUsers();
        usuariosConectados = usuarios.length;
        
        // ✅ Obtener reservas activas hoy desde repository
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        const manana = new Date(hoy);
        manana.setDate(manana.getDate() + 1);
        
        const reservas = await this.historicalRecordRepository.getActiveReservationsToday(hoy, manana);
        reservasActivas = reservas.length;
        
        logger.info('Métricas en tiempo real calculadas con datos reales:', {
          ocupacionActual,
          usuariosConectados,
          reservasActivas,
          totalCeldas,
          celdasOcupadas
        });
        
      } catch (error) {
        logger.error('Error obteniendo datos reales para métricas:', error);
      }
      
      return {
        ocupacionActual,
        usuariosConectados,
        reservasActivas,
        ingresosHoy: reservasActivas * 5000, // Estimación: $5000 por reserva
        ultimaActualizacion: new Date().toISOString()
      };
    } catch (error) {
      logger.error('Error obteniendo métricas en tiempo real:', error);
      throw new Error(`Error obteniendo métricas en tiempo real: ${error.message}`);
    }
  }
}

module.exports = GetRealtimeMetricsHandler;

