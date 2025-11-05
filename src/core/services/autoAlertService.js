const SystemAlertRepository = require('../../infrastructure/repositories/systemAlertRepository');
const AlertConfigurationRepository = require('../../infrastructure/repositories/alertConfigurationRepository');
const CreateAutoAlertHandler = require('./features/systemAlerts/commands/createAutoAlert/createAutoAlertHandler');
const CreateDeviceAlertHandler = require('./features/systemAlerts/commands/createAutoAlert/createDeviceAlertHandler');
const CreateReservationAlertHandler = require('./features/systemAlerts/commands/createAutoAlert/createReservationAlertHandler');
const ParkingCellRepository = require('../../infrastructure/repositories/parkingCellRepository');
const DeviceRepository = require('../../infrastructure/repositories/deviceRepository');
const ReservationRepository = require('../../infrastructure/repositories/reservationRepository');
const logger = require('../utils/logger');

/**
 * Servicio para monitorear eventos y generar alertas automáticas
 */
class AutoAlertService {
    constructor() {
        this.systemAlertRepository = new SystemAlertRepository();
        this.alertConfigRepository = new AlertConfigurationRepository();
        this.parkingCellRepository = new ParkingCellRepository();
        this.deviceRepository = new DeviceRepository();
        this.reservationRepository = new ReservationRepository();
        
        // Handlers
        this.createAutoAlertHandler = new CreateAutoAlertHandler(this.systemAlertRepository);
        this.createDeviceAlertHandler = new CreateDeviceAlertHandler(this.systemAlertRepository);
        this.createReservationAlertHandler = new CreateReservationAlertHandler(this.systemAlertRepository);
        
        // Estado del monitoreo
        this.lastOccupancyCheck = null;
        this.highOccupancyAlertActive = false;
        this.offlineDevicesTracked = new Map(); // deviceId -> { alerted: boolean, lastSeen: Date }
        this.monitoringInterval = null;
        this.config = null;
    }

    /**
     * Carga la configuración actual desde la BD
     */
    async loadConfiguration() {
        try {
            this.config = await this.alertConfigRepository.getConfiguration();
            return this.config;
        } catch (error) {
            logger.error('Error cargando configuración de alertas:', error);
            // Configuración por defecto en caso de error
            this.config = {
                monitoringEnabled: true,
                intervalMinutes: 5,
                occupancyThreshold: 90,
                normalOccupancyThreshold: 80
            };
            return this.config;
        }
    }

    /**
     * Monitorea la ocupación del parqueadero
     * Se debe llamar periódicamente (ej: cada 5 minutos)
     */
    async monitorOccupancy() {
        try {
            // Verificar si el monitoreo de ocupación está habilitado
            const occupancyConfig = this.config?.occupancy || {
                enabled: true,
                highThreshold: this.config?.occupancyThreshold || 90,
                normalThreshold: this.config?.normalOccupancyThreshold || 80
            };

            if (!occupancyConfig.enabled) {
                logger.debug('⏸️  Monitoreo de ocupación deshabilitado');
                return;
            }

            const cells = await this.parkingCellRepository.getAll();
            const totalCells = cells.length;
            const occupiedCells = cells.filter(cell => 
                cell.state === 'ocupada' || cell.state === 'reservada'
            ).length;

            if (totalCells === 0) {
                logger.warn('⚠️  No hay celdas configuradas para monitorear');
                return;
            }

            const occupancyRate = (occupiedCells / totalCells) * 100;

            logger.info(`📊 Monitoreo de ocupación: ${occupancyRate.toFixed(1)}% (${occupiedCells}/${totalCells})`);

            // Alta ocupación
            if (occupancyRate > occupancyConfig.highThreshold && !this.highOccupancyAlertActive) {
                logger.warn(`⚠️  Alta ocupación detectada: ${occupancyRate.toFixed(1)}%`);
                await this.createAutoAlertHandler.createHighOccupancyAlert(occupancyRate, occupancyConfig.highThreshold);
                this.highOccupancyAlertActive = true;
            }

            // Ocupación normalizada
            if (occupancyRate < occupancyConfig.normalThreshold && this.highOccupancyAlertActive) {
                logger.info(`✅ Ocupación normalizada: ${occupancyRate.toFixed(1)}%`);
                await this.createAutoAlertHandler.createNormalOccupancyAlert(occupancyRate);
                this.highOccupancyAlertActive = false;
            }

            this.lastOccupancyCheck = new Date();
        } catch (error) {
            logger.error('Error en monitoreo de ocupación:', error);
        }
    }

    /**
     * Monitorea la salud de los dispositivos IoT
     */
    async monitorDeviceHealth() {
        try {
            const devicesConfig = this.config?.devices || {
                enabled: true,
                offlineMinutes: 5,
                alertOnOffline: true,
                alertOnError: true
            };

            if (!devicesConfig.enabled) {
                logger.debug('⏸️  Monitoreo de dispositivos deshabilitado');
                return;
            }

            const offlineMinutes = devicesConfig.offlineMinutes || 5;
            const devices = await this.deviceRepository.getAll();

            logger.debug(`🔍 Monitoreando ${devices.length} dispositivos`);

            for (const device of devices) {
                const deviceId = device.deviceId;
                const lastHeartbeat = device.health?.lastHeartbeat;

                if (!lastHeartbeat) continue;

                const minutesSinceLastSeen = (Date.now() - new Date(lastHeartbeat).getTime()) / (1000 * 60);
                const isOffline = minutesSinceLastSeen > offlineMinutes;

                // Rastrear estado del dispositivo
                const tracked = this.offlineDevicesTracked.get(deviceId) || { alerted: false };

                // Dispositivo se desconectó
                if (isOffline && !tracked.alerted && devicesConfig.alertOnOffline) {
                    logger.warn(`🔴 Dispositivo offline detectado: ${deviceId} (${minutesSinceLastSeen.toFixed(1)} min sin heartbeat)`);
                    await this.createDeviceAlertHandler.createDeviceOfflineAlert(
                        deviceId,
                        device.name || deviceId,
                        lastHeartbeat
                    );
                    this.offlineDevicesTracked.set(deviceId, { alerted: true, lastSeen: lastHeartbeat });
                }

                // Dispositivo se reconectó
                if (!isOffline && tracked.alerted && devicesConfig.alertOnOffline) {
                    logger.info(`🟢 Dispositivo reconectado: ${deviceId}`);
                    await this.createDeviceAlertHandler.createDeviceOnlineAlert(
                        deviceId,
                        device.name || deviceId
                    );
                    this.offlineDevicesTracked.delete(deviceId);
                }

                // Verificar errores en el dispositivo
                if (device.status === 'error' && devicesConfig.alertOnError) {
                    const lastError = device.health?.lastError;
                    if (lastError && lastError.message) {
                        logger.error(`❌ Error en dispositivo ${deviceId}: ${lastError.message}`);
                        await this.createDeviceAlertHandler.createDetectionErrorAlert(
                            deviceId,
                            device.name || deviceId,
                            lastError.message
                        );
                    }
                }
            }
        } catch (error) {
            logger.error('Error en monitoreo de dispositivos:', error);
        }
    }

    /**
     * Monitorea reservas para detectar anomalías
     */
    async monitorReservations() {
        try {
            const reservationsConfig = this.config?.reservations || {
                enabled: true,
                alertOnExpired: true,
                alertOnNoShow: true,
                noShowMinutes: 15
            };

            if (!reservationsConfig.enabled) {
                logger.debug('⏸️  Monitoreo de reservas deshabilitado');
                return;
            }

            const now = new Date();
            
            // Buscar reservas activas
            const activeReservations = await this.reservationRepository.find({
                status: { $in: ['pending', 'active'] },
                endTime: { $lt: now } // Expiradas
            });

            logger.debug(`🔍 Monitoreando ${activeReservations.length} reservas expiradas`);

            for (const reservation of activeReservations) {
                // Verificar si la celda está ocupada después de expirar
                if (reservationsConfig.alertOnExpired) {
                    const cell = await this.parkingCellRepository.getByStaticId(reservation.cellId);
                    
                    if (cell && (cell.state === 'ocupada' || cell.state === 'reservada')) {
                        logger.warn(`⏰ Reserva ${reservation._id} expirada pero celda ${reservation.cellId} sigue ocupada`);
                        await this.createReservationAlertHandler.createReservationExpiredAlert(
                            reservation._id.toString(),
                            reservation.cellId,
                            reservation.userName || 'Usuario'
                        );
                    }
                }

                // Verificar no-show
                if (reservationsConfig.alertOnNoShow) {
                    const minutesLate = (now - new Date(reservation.startTime)) / (1000 * 60);
                    const noShowThreshold = reservationsConfig.noShowMinutes || 15;

                    if (minutesLate > noShowThreshold && reservation.status === 'pending') {
                        logger.warn(`👻 No-show detectado: Reserva ${reservation._id} (${minutesLate.toFixed(0)} min tarde)`);
                        await this.createReservationAlertHandler.createNoShowAlert(
                            reservation._id.toString(),
                            reservation.cellId,
                            reservation.userName || 'Usuario',
                            Math.floor(minutesLate)
                        );
                    }
                }
            }
        } catch (error) {
            logger.error('Error en monitoreo de reservas:', error);
        }
    }

    /**
     * Métodos públicos para ser llamados desde otros servicios
     */
    async handleDeviceOffline(deviceId, deviceName, lastSeen) {
        const devicesConfig = this.config?.devices || { alertOnOffline: true };
        if (!devicesConfig.alertOnOffline) return;
        
        await this.createDeviceAlertHandler.createDeviceOfflineAlert(deviceId, deviceName, lastSeen);
    }

    async handleDetectionError(deviceId, deviceName, errorMessage) {
        const devicesConfig = this.config?.devices || { alertOnError: true };
        if (!devicesConfig.alertOnError) return;
        
        await this.createDeviceAlertHandler.createDetectionErrorAlert(deviceId, deviceName, errorMessage);
    }

    async handleLowConfidence(deviceId, deviceName, cellId, confidence) {
        const devicesConfig = this.config?.devices || { alertOnLowConfidence: false, lowConfidenceThreshold: 0.7 };
        if (!devicesConfig.alertOnLowConfidence) return;
        if (confidence >= devicesConfig.lowConfidenceThreshold) return;
        
        await this.createDeviceAlertHandler.createLowConfidenceAlert(
            deviceId, 
            deviceName, 
            cellId, 
            confidence, 
            devicesConfig.lowConfidenceThreshold
        );
    }

    /**
     * Inicia el monitoreo automático
     * Lee la configuración de la BD para determinar el intervalo
     */
    async startMonitoring() {
        try {
            // Detener monitoreo existente si lo hay
            this.stopMonitoring();

            // Cargar configuración
            await this.loadConfiguration();

            if (!this.config.monitoringEnabled) {
                logger.info('⏸️  Monitoreo automático deshabilitado por configuración');
                return;
            }

            const intervalMinutes = this.config.intervalMinutes || 5;
            logger.info(`🔄 Iniciando monitoreo automático de alertas (cada ${intervalMinutes} minutos)`);
            logger.info(`   📊 Ocupación: ${this.config?.occupancy?.enabled !== false ? 'ACTIVO' : 'DESACTIVADO'}`);
            logger.info(`   📱 Dispositivos: ${this.config?.devices?.enabled !== false ? 'ACTIVO' : 'DESACTIVADO'}`);
            logger.info(`   📅 Reservas: ${this.config?.reservations?.enabled !== false ? 'ACTIVO' : 'DESACTIVADO'}`);
            
            // Ejecutar todos los monitores inmediatamente
            await Promise.allSettled([
                this.monitorOccupancy(),
                this.monitorDeviceHealth(),
                this.monitorReservations()
            ]);
            
            // Ejecutar periódicamente
            this.monitoringInterval = setInterval(async () => {
                await Promise.allSettled([
                    this.monitorOccupancy(),
                    this.monitorDeviceHealth(),
                    this.monitorReservations()
                ]);
            }, intervalMinutes * 60 * 1000);
        } catch (error) {
            logger.error('Error iniciando monitoreo automático:', error);
        }
    }

    /**
     * Reinicia el monitoreo con la configuración actualizada
     */
    async restartMonitoring() {
        logger.info('🔄 Reiniciando monitoreo automático...');
        await this.startMonitoring();
    }

    /**
     * Detiene el monitoreo automático
     */
    stopMonitoring() {
        if (this.monitoringInterval) {
            clearInterval(this.monitoringInterval);
            logger.info('⏹️  Monitoreo automático de alertas detenido');
        }
    }
}

// Exportar instancia singleton
const autoAlertService = new AutoAlertService();
module.exports = autoAlertService;

