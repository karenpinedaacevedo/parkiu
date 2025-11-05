const logger = require('../../../../../utils/logger');

/**
 * Handler para obtener eficiencia de reservas
 */
class GetReservationEfficiencyHandler {
  constructor(reservationRepository, parkingCellRepository) {
    this.reservationRepository = reservationRepository;
    this.parkingCellRepository = parkingCellRepository;
  }

  /**
   * Ejecutar query
   * @param {GetReservationEfficiencyQuery} query
   * @returns {Promise<Object>}
   */
  async handle(query) {
    try {
      logger.info('Obteniendo eficiencia de reservas');
      
      const { fechaInicio, fechaFin } = query;
      let fechaInicioDate, fechaFinDate;
      
      if (fechaInicio && fechaFin) {
        fechaInicioDate = new Date(fechaInicio);
        fechaInicioDate.setHours(0, 0, 0, 0);
        fechaFinDate = new Date(fechaFin);
        fechaFinDate.setHours(23, 59, 59, 999);
        logger.info(`Filtrando eficiencia de reservas del ${fechaInicioDate.toISOString()} al ${fechaFinDate.toISOString()}`);
      }
      
      const reservas = fechaInicio && fechaFin
        ? await this.reservationRepository.getByDateRange(fechaInicioDate, fechaFinDate)
        : await this.reservationRepository.getAll();
        
      const celdas = await this.parkingCellRepository.getAll();
      
      const totalReservas = reservas.length;
      const completadas = reservas.filter(r => r.status === 'completed').length;
      const canceladas = reservas.filter(r => r.status === 'cancelled').length;
      
      // Tasa de completitud
      const tasaCompletitud = totalReservas > 0 
        ? Math.round((completadas / totalReservas) * 100) 
        : 0;
      
      // Tasa de cancelación
      const tasaCancelacion = totalReservas > 0 
        ? Math.round((canceladas / totalReservas) * 100) 
        : 0;
      
      // Utilización de celdas (% de tiempo que las celdas están reservadas)
      const celdasConReservas = new Set(reservas.map(r => r.cellId)).size;
      const tasaUtilizacion = celdas.length > 0 
        ? Math.round((celdasConReservas / celdas.length) * 100) 
        : 0;
      
      // Tiempo promedio de reserva
      let tiempoTotal = 0;
      reservas.forEach(r => {
        const inicio = new Date(r.startTime);
        const fin = new Date(r.endTime);
        const duracion = (fin - inicio) / (1000 * 60 * 60); // horas
        tiempoTotal += duracion;
      });
      const tiempoPromedio = totalReservas > 0 ? (tiempoTotal / totalReservas).toFixed(1) : 0;
      
      // Celdas más utilizadas
      const celdasConteo = {};
      reservas.forEach(r => {
        celdasConteo[r.cellId] = (celdasConteo[r.cellId] || 0) + 1;
      });
      
      const celdasMasUsadas = Object.entries(celdasConteo)
        .map(([cellId, count]) => {
          const celda = celdas.find(c => 
            (c.id && c.id.toString() === cellId) || 
            (c._id && c._id.toString() === cellId) ||
            c.cellId === cellId
          );
          return {
            cellId,
            location: celda?.location || celda?.cellLocation || `Celda ${cellId}`,
            reservas: count
          };
        })
        .sort((a, b) => b.reservas - a.reservas)
        .slice(0, 5);
      
      // Horarios pico (horas con más reservas)
      const reservasPorHora = Array.from({ length: 24 }, (_, hora) => {
        const count = reservas.filter(r => {
          const horaInicio = new Date(r.startTime).getHours();
          return horaInicio === hora;
        }).length;
        return { hora: `${hora}:00`, reservas: count };
      });
      
      const horariosPico = reservasPorHora
        .sort((a, b) => b.reservas - a.reservas)
        .slice(0, 3);
      
      const eficiencia = {
        tasas: {
          completitud: tasaCompletitud,
          cancelacion: tasaCancelacion,
          utilizacion: tasaUtilizacion
        },
        tiempos: {
          promedioReserva: parseFloat(tiempoPromedio)
        },
        rankings: {
          celdasMasUsadas,
          horariosPico
        }
      };
      
      logger.info('Eficiencia de reservas calculada:', {
        tasaCompletitud,
        tasaCancelacion,
        tasaUtilizacion
      });
      
      return eficiencia;
    } catch (error) {
      logger.error('Error obteniendo eficiencia de reservas:', error);
      throw new Error(`Error obteniendo eficiencia de reservas: ${error.message}`);
    }
  }
}

module.exports = GetReservationEfficiencyHandler;

