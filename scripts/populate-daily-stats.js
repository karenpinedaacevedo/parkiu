/**
 * Script para poblar estadísticas diarias históricas
 * Uso: node scripts/populate-daily-stats.js [diasAtras]
 * Ejemplo: node scripts/populate-daily-stats.js 30  (calcula últimos 30 días)
 */

const mongoose = require('mongoose');
const dailyStatsService = require('../src/core/services/dailyStatsService');
const logger = require('../src/core/utils/logger');

// Configuración de MongoDB
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/parkiu';

async function populateDailyStats(diasAtras = 30) {
  try {
    logger.info(`📊 Poblando estadísticas diarias para los últimos ${diasAtras} días...`);
    
    // Conectar a MongoDB
    await mongoose.connect(MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    logger.info('✅ Conectado a MongoDB');
    
    // Calcular fechas
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    
    const fechaInicio = new Date(hoy);
    fechaInicio.setDate(hoy.getDate() - diasAtras);
    
    const fechaFin = new Date(hoy);
    fechaFin.setDate(hoy.getDate() - 1); // Hasta ayer (hoy se calcula en tiempo real)
    
    logger.info(`📅 Rango: ${fechaInicio.toDateString()} - ${fechaFin.toDateString()}`);
    
    // Calcular estadísticas
    const results = await dailyStatsService.calculateStatsForRange(fechaInicio, fechaFin);
    
    logger.info(`✅ Pobladas estadísticas para ${results.length} días`);
    
    // Mostrar resumen
    const totalReservas = results.reduce((sum, r) => sum + r.reservas.totales, 0);
    const ocupacionPromedio = Math.round(
      results.reduce((sum, r) => sum + r.ocupacion.promedio, 0) / results.length
    );
    
    logger.info('📊 Resumen:');
    logger.info(`   - Total de reservas: ${totalReservas}`);
    logger.info(`   - Ocupación promedio: ${ocupacionPromedio}%`);
    logger.info(`   - Días procesados: ${results.length}`);
    
  } catch (error) {
    logger.error('❌ Error poblando estadísticas:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    logger.info('👋 Desconectado de MongoDB');
    process.exit(0);
  }
}

// Obtener días desde argumentos de línea de comandos
const diasAtras = parseInt(process.argv[2]) || 30;

populateDailyStats(diasAtras);





