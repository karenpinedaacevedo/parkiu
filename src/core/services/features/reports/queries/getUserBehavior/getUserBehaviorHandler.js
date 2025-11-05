const logger = require('../../../../../utils/logger');

/**
 * Handler para obtener comportamiento de usuarios
 * Utiliza estrategia híbrida: DailyStats (histórico) + tiempo real
 */
class GetUserBehaviorHandler {
  constructor(userRepository, historicalRecordRepository, dailyStatsRepository, parkingCellRepository) {
    this.userRepository = userRepository;
    this.historicalRecordRepository = historicalRecordRepository;
    this.dailyStatsRepository = dailyStatsRepository;
    this.parkingCellRepository = parkingCellRepository;
  }

  /**
   * Ejecutar query
   * @param {GetUserBehaviorQuery} query
   * @returns {Promise<Object>}
   */
  async handle(query) {
    try {
      logger.info('📊 Obteniendo comportamiento de usuarios (OPTIMIZADO)');
      
      let fechaInicioDate, fechaFinDate;
      
      if (query.fechaInicio && query.fechaFin) {
        fechaInicioDate = new Date(query.fechaInicio);
        fechaInicioDate.setHours(0, 0, 0, 0);
        fechaFinDate = new Date(query.fechaFin);
        fechaFinDate.setHours(23, 59, 59, 999);
        logger.info(`📅 Rango: ${fechaInicioDate.toDateString()} - ${fechaFinDate.toDateString()}`);
      }
      
      // === ESTRATEGIA HÍBRIDA ===
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      const manana = new Date(hoy);
      manana.setDate(manana.getDate() + 1);
      
      const esHoy = fechaInicioDate && fechaFinDate && 
                    fechaInicioDate >= hoy && fechaFinDate < manana;
      const esSoloHistorico = fechaFinDate && fechaFinDate < hoy;
      
      // === DATOS HISTÓRICOS (DailyStats) ===
      if (esSoloHistorico && fechaInicioDate) {
        logger.info('✅ Usando DailyStats para datos históricos');
        
        const stats = await this.dailyStatsRepository.getByDateRange(fechaInicioDate, fechaFinDate);
        
        if (stats.length > 0 && stats[0].comportamiento) {
          const patronesAgregados = Array.from({ length: 24 }, (_, hora) => {
            const totalUsuarios = stats.reduce((sum, stat) => {
              const patron = stat.comportamiento?.patronesHora?.find(p => p.hora === hora);
              return sum + (patron?.usuarios || 0);
            }, 0);
            return { hora, usuarios: Math.round(totalUsuarios / stats.length) };
          });
          
          const zonasMap = {};
          stats.forEach(stat => {
            stat.comportamiento?.zonas?.forEach(z => {
              zonasMap[z.zona] = (zonasMap[z.zona] || 0) + z.usuarios;
            });
          });
          const zonas = Object.entries(zonasMap)
            .map(([zona, usuarios]) => ({ zona, usuarios: Math.round(usuarios / stats.length) }))
            .sort((a, b) => b.usuarios - a.usuarios)
            .slice(0, 5);
          
          const frecuenciaMap = {};
          stats.forEach(stat => {
            stat.comportamiento?.frecuencia?.forEach(f => {
              frecuenciaMap[f.rango] = (frecuenciaMap[f.rango] || 0) + f.usuarios;
            });
          });
          const frecuencia = Object.entries(frecuenciaMap)
            .map(([rango, usuarios]) => ({ rango, usuarios: Math.round(usuarios / stats.length) }));
          
          const comportamiento = { patrones: patronesAgregados, zonas, frecuencia };
          
          logger.info(`✅ Comportamiento histórico: ${stats.length} días`);
          return comportamiento;
        } else {
          logger.warn('⚠️ No hay datos históricos, usando fallback');
        }
      }
      
      // === TIEMPO REAL ===
      logger.info(esHoy ? '⏱️  HOY (tiempo real)' : '⏱️  Tiempo real');
      
      const usuarios = await this.userRepository.getActiveUsers();
      const registros = fechaInicioDate && fechaFinDate 
        ? await this.historicalRecordRepository.getByDateRange(fechaInicioDate, fechaFinDate)
        : await this.historicalRecordRepository.getAll();
      
      const patrones = Array.from({ length: 24 }, (_, hora) => {
        const registrosHora = registros.filter(r => {
          const horaRegistro = new Date(r.timestamp).getHours();
          return horaRegistro === hora;
        });
        return { hora, usuarios: registrosHora.length };
      });
      
      const frecuenciaMap = {};
      usuarios.forEach(usuario => {
        const reservasUsuario = registros.filter(r => r.userId === usuario.email).length;
        let rango = 'Bajo (0-5)';
        if (reservasUsuario > 20) rango = 'Muy Alto (20+)';
        else if (reservasUsuario > 10) rango = 'Alto (10-20)';
        else if (reservasUsuario > 5) rango = 'Medio (5-10)';
        frecuenciaMap[rango] = (frecuenciaMap[rango] || 0) + 1;
      });
      const frecuencia = Object.entries(frecuenciaMap).map(([rango, usuarios]) => ({
        rango, usuarios
      }));
      
      const celdas = await this.parkingCellRepository.getAll({});
      const zonasMap = {};
      celdas.forEach(celda => {
        const zona = celda.zone || `Zona ${Math.ceil(celda.id / 20)}` || 'A';
        zonasMap[zona] = (zonasMap[zona] || 0) + (celda.state === 'ocupado' ? 1 : 0);
      });
      const zonas = Object.entries(zonasMap)
        .map(([zona, usuarios]) => ({ zona, usuarios }))
        .sort((a, b) => b.usuarios - a.usuarios)
        .slice(0, 5);
      
      const comportamiento = { patrones, zonas, frecuencia };
      logger.info(`✅ Comportamiento: ${registros.length} registros`);
      
      return comportamiento;
    } catch (error) {
      logger.error('Error obteniendo comportamiento de usuarios:', error);
      throw new Error(`Error obteniendo comportamiento de usuarios: ${error.message}`);
    }
  }
}

module.exports = GetUserBehaviorHandler;

