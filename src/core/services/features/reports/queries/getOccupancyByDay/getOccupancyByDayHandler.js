const logger = require('../../../../../utils/logger');

/**
 * Handler para obtener ocupación por día
 */
class GetOccupancyByDayHandler {
  constructor(dailyStatsRepository, parkingCellRepository, reservationRepository) {
    this.dailyStatsRepository = dailyStatsRepository;
    this.parkingCellRepository = parkingCellRepository;
    this.reservationRepository = reservationRepository;
  }

  /**
   * Ejecutar query
   * @param {GetOccupancyByDayQuery} query
   * @returns {Promise<Array>}
   */
  async handle(query) {
    try {
      logger.info('Obteniendo ocupación por día');
      
      // Validar y parsear fechas
      const fechaInicio = query.inicio ? new Date(query.inicio) : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const fechaFin = query.fin ? new Date(query.fin) : new Date();
      
      fechaInicio.setHours(0, 0, 0, 0);
      fechaFin.setHours(23, 59, 59, 999);
      
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      const incluyeHoy = fechaFin >= hoy;
      
      // Obtener total de celdas
      const celdas = await this.parkingCellRepository.getAll();
      const totalCeldas = celdas.length;
      
      const datosOcupacion = [];
      
      // === ESTRATEGIA: Intentar usar histórico, si no hay, calcular en tiempo real ===
      if (!incluyeHoy) {
        // CASO 1: Rango 100% histórico (no incluye hoy)
        logger.info('📚 Intentando usar datos históricos (rango no incluye hoy)');
        
        try {
          const statsHistoricos = await this.dailyStatsRepository.getStatsForRange(fechaInicio, fechaFin);
          
          if (statsHistoricos && statsHistoricos.length > 0) {
            logger.info(`✅ Usando ${statsHistoricos.length} días de histórico`);
            
            // Usar datos históricos
            statsHistoricos.forEach(stat => {
              datosOcupacion.push({
                dia: stat.fecha.toISOString().split('T')[0],
                ocupacion: stat.ocupacion.promedio,
                reservas: stat.ocupacion.totalReservas,
                timestamp: stat.fecha.toISOString()
              });
            });
          } else {
            logger.warn('⚠️ No hay datos históricos, calculando en tiempo real');
            throw new Error('Sin histórico');
          }
        } catch (error) {
          logger.warn('📊 Calculando ocupación por día en tiempo real (sin histórico)');
          const datosCalculados = await this.reservationRepository.calculateOccupancyByDay(
            fechaInicio,
            fechaFin,
            celdas,
            totalCeldas,
            hoy
          );
          datosOcupacion.push(...datosCalculados);
        }
      } else if (incluyeHoy && fechaInicio < hoy) {
        // CASO 2: Rango híbrido (incluye hoy + días pasados)
        logger.info('🔀 Usando modo HÍBRIDO (histórico + hoy en tiempo real)');
        
        // Calcular fecha de ayer
        const ayer = new Date(hoy);
        ayer.setDate(ayer.getDate() - 1);
        ayer.setHours(0, 0, 0, 0);
        const finAyer = new Date(ayer);
        finAyer.setHours(23, 59, 59, 999);
        
        try {
          // Obtener histórico (desde fechaInicio hasta ayer)
          const statsHistoricos = await this.dailyStatsRepository.getStatsForRange(fechaInicio, finAyer);
          
          if (statsHistoricos && statsHistoricos.length > 0) {
            logger.info(`✅ Usando ${statsHistoricos.length} días de histórico`);
            
            statsHistoricos.forEach(stat => {
              datosOcupacion.push({
                dia: stat.fecha.toISOString().split('T')[0],
                ocupacion: stat.ocupacion.promedio,
                reservas: stat.ocupacion.totalReservas,
                timestamp: stat.fecha.toISOString()
              });
            });
          }
        } catch (error) {
          logger.warn('⚠️ Error leyendo histórico, calculando todo en tiempo real');
        }
        
        // Agregar HOY en tiempo real
        const celdasOcupadas = celdas.filter(celda => celda.state === 'ocupado').length;
        const ocupacionHoy = totalCeldas > 0 ? Math.round((celdasOcupadas / totalCeldas) * 100) : 0;
        
        datosOcupacion.push({
          dia: hoy.toISOString().split('T')[0],
          ocupacion: ocupacionHoy,
          reservas: celdasOcupadas,
          timestamp: hoy.toISOString()
        });
        
        logger.info(`✅ Agregado HOY en tiempo real (${ocupacionHoy}%)`);
      } else {
        // CASO 3: Solo HOY
        logger.info('⚡ Calculando solo HOY en tiempo real');
        
        const celdasOcupadas = celdas.filter(celda => celda.state === 'ocupado').length;
        const ocupacionHoy = totalCeldas > 0 ? Math.round((celdasOcupadas / totalCeldas) * 100) : 0;
        
        datosOcupacion.push({
          dia: hoy.toISOString().split('T')[0],
          ocupacion: ocupacionHoy,
          reservas: celdasOcupadas,
          timestamp: hoy.toISOString()
        });
      }
      
      logger.info('Ocupación por día calculada:', {
        fechaInicio: fechaInicio.toISOString(),
        fechaFin: fechaFin.toISOString(),
        totalDias: datosOcupacion.length,
        ocupacionPromedio: datosOcupacion.length > 0 
          ? Math.round(datosOcupacion.reduce((sum, d) => sum + d.ocupacion, 0) / datosOcupacion.length)
          : 0
      });
      
      return datosOcupacion;
    } catch (error) {
      logger.error('Error obteniendo ocupación por día:', error);
      throw new Error(`Error obteniendo ocupación por día: ${error.message}`);
    }
  }
}

module.exports = GetOccupancyByDayHandler;

