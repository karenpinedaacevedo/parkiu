const logger = require('../../../../../utils/logger');

/**
 * Handler para obtener ocupación por hora
 */
class GetOccupancyByHourHandler {
  constructor(parkingCellRepository, reservationRepository, dailyStatsRepository) {
    this.parkingCellRepository = parkingCellRepository;
    this.reservationRepository = reservationRepository;
    this.dailyStatsRepository = dailyStatsRepository;
  }

  /**
   * Ejecutar query
   * @param {GetOccupancyByHourQuery} query
   * @returns {Promise<Array>}
   */
  async handle(query) {
    try {
      logger.info('Obteniendo ocupación por hora');
      
      const fechaBusqueda = query.fecha ? new Date(query.fecha) : new Date();
      fechaBusqueda.setHours(0, 0, 0, 0);
      
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      const esHoy = fechaBusqueda.getTime() === hoy.getTime();
      
      // Logging
      if (esHoy) {
        logger.info('📊 Calculando ocupación por hora de HOY en tiempo real');
      } else {
        logger.info('📚 Intentando usar datos históricos para', fechaBusqueda.toDateString());
      }
      
      // Obtener total de celdas desde repository
      const celdas = await this.parkingCellRepository.getAll({});
      const totalCeldas = celdas.length;
      const celdasOcupadas = celdas.filter(celda => celda.state === 'ocupado').length;
      const ocupacionActual = totalCeldas > 0 ? Math.round((celdasOcupadas / totalCeldas) * 100) : 0;
      
      // Obtener reservas del día buscado desde repository
      const inicioDia = new Date(fechaBusqueda);
      inicioDia.setHours(0, 0, 0, 0);
      const finDia = new Date(fechaBusqueda);
      finDia.setHours(23, 59, 59, 999);
      
      const reservasDelDia = await this.reservationRepository.getByDateRange(inicioDia, finDia);
      
      logger.info(`Reservas encontradas para ${fechaBusqueda.toDateString()}: ${reservasDelDia.length}`);
      
      // Calcular ocupación real por hora basándose en reservas
      const datosOcupacion = [];
      const ahora = new Date();
      const horaActual = ahora.getHours();
      
      for (let hora = 0; hora < 24; hora++) {
        const horaInicio = new Date(fechaBusqueda);
        horaInicio.setHours(hora, 0, 0, 0);
        const horaFin = new Date(fechaBusqueda);
        horaFin.setHours(hora, 59, 59, 999);
        
        let ocupacion;
        
        // Si es la hora actual y es hoy, usar datos reales de ParkingCell
        if (hora === horaActual && fechaBusqueda.toDateString() === ahora.toDateString()) {
          ocupacion = ocupacionActual;
        } else if (hora > horaActual && fechaBusqueda.toDateString() === ahora.toDateString()) {
          // Horas futuras de hoy = 0
          ocupacion = 0;
        } else {
          // Contar reservas que estuvieron activas en esta hora
          const reservasEnHora = reservasDelDia.filter(reserva => {
            const inicioReserva = new Date(reserva.startTime);
            const finReserva = new Date(reserva.endTime);
            
            // La reserva estuvo activa si:
            // - Inició antes o durante esta hora Y
            // - Finalizó después de que comenzó esta hora
            return inicioReserva <= horaFin && finReserva >= horaInicio;
          });
          
          ocupacion = totalCeldas > 0 ? Math.round((reservasEnHora.length / totalCeldas) * 100) : 0;
        }
        
        datosOcupacion.push({
          hora,
          ocupacion,
          timestamp: horaInicio.toISOString()
        });
      }
      
      logger.info('Ocupación por hora calculada:', {
        fecha: fechaBusqueda.toISOString(),
        totalHoras: datosOcupacion.length,
        ocupacionPromedio: Math.round(datosOcupacion.reduce((sum, d) => sum + d.ocupacion, 0) / datosOcupacion.length),
        ocupacionActual
      });
      
      return datosOcupacion;
    } catch (error) {
      logger.error('Error obteniendo ocupación por hora:', error);
      throw new Error(`Error obteniendo ocupación por hora: ${error.message}`);
    }
  }
}

module.exports = GetOccupancyByHourHandler;

