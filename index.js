const { server, initializeApp, io } = require('./src/adapters/app');
const autoAlertService = require('./src/core/services/autoAlertService');
const reservationScheduler = require('./src/core/services/reservationScheduler');
const auditService = require('./src/core/services/auditService');
const dailyStatsJob = require('./src/core/jobs/dailyStatsJob');
const ReportConfigurationRepository = require('./src/infrastructure/repositories/reportConfigurationRepository');
const HourSuggestionRepository = require('./src/infrastructure/repositories/hourSuggestionRepository');
const DeviceService = require('./src/core/services/deviceService');
const RealtimeEvents = require('./src/infrastructure/websocket/realtimeEvents');
const mongoService = require('./src/infrastructure/database/mongoService');
const PORT = process.env.PORT || 4000;

async function startServer() {
  try {
    // Inicializar aplicación (MongoDB + WebSockets)
    await initializeApp();
    
    // 🎯 MOSTRAR MODO DE TRANSACCIONES (VISUAL)
    console.log('\n╔════════════════════════════════════════════════════════╗');
    if (mongoService.supportsTransactions()) {
      console.log('║  🚀 MODO: PRODUCCIÓN (Replica Set)                    ║');
      console.log('║  ✅ Transacciones: HABILITADAS                        ║');
      console.log('║  ✅ Atomicidad: GARANTIZADA                           ║');
      console.log('║  ✅ Rollback: AUTOMÁTICO                              ║');
      console.log('║  🔔 Change Streams: ACTIVOS                           ║');
    } else {
      console.log('║  ⚠️  MODO: DESARROLLO (Standalone)                    ║');
      console.log('║  ⚠️  Transacciones: DESHABILITADAS                    ║');
      console.log('║  ⚠️  Atomicidad: NO GARANTIZADA                       ║');
      console.log('║  ⚠️  Rollback: NO DISPONIBLE                          ║');
      console.log('║  ℹ️  Fallback: Modo sin transacciones activo          ║');
    }
    console.log('╚════════════════════════════════════════════════════════╝\n');
    
    // Inyectar realtimeEvents en auditService para eventos en tiempo real
    const realtimeEvents = new RealtimeEvents(io);
    auditService.setRealtimeEvents(realtimeEvents);
    
    // Inyectar realtimeEvents en reportController para eventos en tiempo real de reportes
    const reportController = require('./src/adapters/controllers/reportController');
    reportController.setRealtimeEvents(realtimeEvents);
    
    // Resetear estado de todos los dispositivos a 'offline' al iniciar
    console.log('🔄 Reseteando estado de dispositivos a offline...');
    const deviceService = new DeviceService(io);
    const devices = await deviceService.getAllDevices();
    for (const device of devices) {
      if (device.status !== 'offline') {
        await deviceService.updateDeviceStatus(device.deviceId, 'offline');
        console.log(`   📱 ${device.deviceId} → offline`);
      }
    }
    console.log(`✅ ${devices.length} dispositivos reseteados a offline`);
    
    // Precargar configuración de reportes por defecto
    const reportConfigRepo = new ReportConfigurationRepository();
    await reportConfigRepo.seedDefaultConfiguration();
    
    // Precargar sugerencias de horarios para app móvil
    const hourSuggestionRepo = new HourSuggestionRepository();
    await hourSuggestionRepo.seedDefault();
    
    // Inyectar repositories en el scheduler (arquitectura limpia)
    const reservationRepo = require('./src/infrastructure/repositories/reservationRepository');
    const parkingCellRepo = require('./src/infrastructure/repositories/parkingCellRepository');
    const reservationRepository = new reservationRepo();
    const parkingCellRepository = new parkingCellRepo();
    reservationScheduler.setRepositories(reservationRepository, parkingCellRepository);
    console.log('✅ Repositories inyectados en ReservationScheduler');
    
    // Inyectar repositories en dailyStatsService (arquitectura limpia)
    const dailyStatsService = require('./src/core/services/dailyStatsService');
    const DailyStatsRepo = require('./src/infrastructure/repositories/dailyStatsRepository');
    const UserRepo = require('./src/infrastructure/repositories/userRepository');
    const dailyStatsRepository = new DailyStatsRepo();
    const userRepository = new UserRepo();
    dailyStatsService.setRepositories(
      dailyStatsRepository,
      reservationRepository,
      userRepository,
      parkingCellRepository
    );
    console.log('✅ Repositories inyectados en DailyStatsService');
    
    // Inyectar repositories en predictionService (arquitectura limpia)
    const predictionService = require('./src/core/services/predictionService');
    predictionService.setRepositories(
      dailyStatsRepository,
      parkingCellRepository,
      userRepository
    );
    console.log('✅ Repositories inyectados en PredictionService');
    
    // Inyectar repositories en permissionCacheService (arquitectura limpia)
    const permissionCacheService = require('./src/core/services/permissionCacheService');
    const PermissionRepo = require('./src/infrastructure/repositories/permissionRepository');
    const RoleRepo = require('./src/infrastructure/repositories/roleRepository');
    const permissionRepository = new PermissionRepo();
    const roleRepository = new RoleRepo();
    permissionCacheService.setRepositories(permissionRepository, roleRepository);
    console.log('✅ Repositories inyectados en PermissionCacheService');
    
    // Calentar cache de permisos (después de inyectar repositories)
    await permissionCacheService.warmUp();
    console.log('✅ Cache de permisos pre-calentado');
    
    // Iniciar monitoreo automático de alertas
    await autoAlertService.startMonitoring();
    
    // Iniciar scheduler de reservas (basado en eventos + respaldo cada 5min)
    await reservationScheduler.start();
    
    // Iniciar job diario de estadísticas (00:05 todos los días)
    dailyStatsJob.start();
    
    // Iniciar servidor
    server.listen(PORT, () => {
      console.log(`🚀 Servidor ejecutándose en puerto ${PORT}`);
      console.log(`📚 Documentación disponible en http://localhost:${PORT}/api-docs`);
      console.log(`🔌 WebSocket disponible en ws://localhost:${PORT}`);
      console.log(`📱 API pública disponible en http://localhost:${PORT}/api/public`);
      console.log(`🤖 Monitoreo automático de alertas activado`);
      console.log(`⏰ Scheduler de reservas activado (basado en eventos)`);
      console.log(`📊 Job diario de estadísticas programado (00:05 todos los días)`);
      console.log(`⚙️  Configuración de reportes inicializada`);
      console.log(`💡 Sugerencias de horarios para app móvil listas`);
    });
  } catch (error) {
    console.error('❌ Error iniciando servidor:', error);
    process.exit(1);
  }
}

startServer();
