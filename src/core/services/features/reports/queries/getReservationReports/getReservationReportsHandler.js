const logger = require('../../../../../utils/logger');

/**
 * Handler para obtener reportes de reservas
 */
class GetReservationReportsHandler {
  constructor(reservationRepository) {
    this.reservationRepository = reservationRepository;
  }

  /**
   * Ejecutar query
   * @param {GetReservationReportsQuery} query
   * @returns {Promise<Object>}
   */
  async handle(query) {
    try {
      logger.info('Obteniendo reportes de reservas');
      
      const { fechaInicio, fechaFin } = query;
      let fechaInicioDate, fechaFinDate;
      
      if (fechaInicio && fechaFin) {
        fechaInicioDate = new Date(fechaInicio);
        fechaInicioDate.setHours(0, 0, 0, 0);
        fechaFinDate = new Date(fechaFin);
        fechaFinDate.setHours(23, 59, 59, 999);
        logger.info(`Filtrando reportes de reservas del ${fechaInicioDate.toISOString()} al ${fechaFinDate.toISOString()}`);
      }
      
      // Obtener reservas (filtradas por fecha si se proporciona)
      const reservas = fechaInicio && fechaFin
        ? await this.reservationRepository.getByDateRange(fechaInicioDate, fechaFinDate)
        : await this.reservationRepository.getAll();
      
      // Calcular métricas generales
      const totalReservas = reservas.length;
      const completadas = reservas.filter(r => r.status === 'completed').length;
      const canceladas = reservas.filter(r => r.status === 'cancelled').length;
      const activas = reservas.filter(r => r.status === 'active').length;
      const expiradas = reservas.filter(r => r.status === 'expired').length;
      
      const tasaExito = totalReservas > 0 ? Math.round((completadas / totalReservas) * 100) : 0;
      
      // Distribución por hora (reservas que inician en cada hora)
      const reservasPorHora = Array.from({ length: 24 }, (_, hora) => {
        const count = reservas.filter(r => {
          const horaInicio = new Date(r.startTime).getHours();
          return horaInicio === hora;
        }).length;
        return { hora, reservas: count };
      });
      
      // Distribución por día de la semana
      const diasSemana = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
      const reservasPorDia = diasSemana.map((dia, index) => {
        const count = reservas.filter(r => {
          const diaSemana = new Date(r.startTime).getDay();
          return diaSemana === index;
        }).length;
        return { dia, reservas: count };
      });
      
      // Duración promedio de reservas
      let duracionTotal = 0;
      reservas.forEach(r => {
        const inicio = new Date(r.startTime);
        const fin = new Date(r.endTime);
        const duracion = (fin - inicio) / (1000 * 60 * 60); // horas
        duracionTotal += duracion;
      });
      const duracionPromedio = totalReservas > 0 ? (duracionTotal / totalReservas).toFixed(1) : 0;
      
      // Reservas recientes (últimos 7 días)
      const hace7Dias = new Date();
      hace7Dias.setDate(hace7Dias.getDate() - 7);
      const reservasRecientes = reservas.filter(r => new Date(r.createdAt) >= hace7Dias).length;
      
      const reporte = {
        metricas: {
          total: totalReservas,
          completadas,
          canceladas,
          activas,
          expiradas,
          tasaExito,
          duracionPromedio: parseFloat(duracionPromedio),
          recientes: reservasRecientes
        },
        distribuciones: {
          porHora: reservasPorHora,
          porDia: reservasPorDia
        }
      };
      
      logger.info('Reportes de reservas generados:', {
        totalReservas,
        completadas,
        tasaExito
      });
      
      return reporte;
    } catch (error) {
      logger.error('Error obteniendo reportes de reservas:', error);
      throw new Error(`Error obteniendo reportes de reservas: ${error.message}`);
    }
  }
}

module.exports = GetReservationReportsHandler;

