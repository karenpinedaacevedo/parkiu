const cron = require('node-cron');
const logger = require('../utils/logger');
const dailyStatsService = require('../services/dailyStatsService');

class DailyStatsJob {
  constructor() {
    this.job = null;
  }
  
  /**
   * Inicia el job que se ejecuta diariamente a las 00:05
   */
  start() {
    // Programar para las 00:05 (5 minutos después de medianoche)
    // Formato: minuto hora día mes díaSemana
    this.job = cron.schedule('5 0 * * *', async () => {
      logger.info('🕐 Ejecutando job diario de estadísticas...');
      
      try {
        const stats = await dailyStatsService.calculateYesterdayStats();
        
        logger.info('✅ Job diario de estadísticas completado:', {
          fecha: stats.fecha,
          reservas: stats.reservas.totales,
          ocupacionPromedio: stats.ocupacion.promedio
        });
        
      } catch (error) {
        logger.error('❌ Error en job diario de estadísticas:', error);
      }
    }, {
      scheduled: true,
      timezone: "America/Bogota" // Ajusta a tu zona horaria
    });
    
    logger.info('✅ Job diario de estadísticas programado (00:05 todos los días)');
  }
  
  /**
   * Detiene el job
   */
  stop() {
    if (this.job) {
      this.job.stop();
      logger.info('⏹️ Job diario de estadísticas detenido');
    }
  }
  
  /**
   * Ejecuta el job manualmente (útil para testing)
   */
  async runManually() {
    logger.info('▶️ Ejecutando job manualmente...');
    try {
      const stats = await dailyStatsService.calculateYesterdayStats();
      logger.info('✅ Job manual completado');
      return stats;
    } catch (error) {
      logger.error('❌ Error ejecutando job manualmente:', error);
      throw error;
    }
  }
}

module.exports = new DailyStatsJob();





