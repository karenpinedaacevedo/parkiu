const logger = require('../../../../../utils/logger');

/**
 * Handler para crear alertas automáticas relacionadas con reservas
 */
class CreateReservationAlertHandler {
  constructor(systemAlertRepository) {
    this.systemAlertRepository = systemAlertRepository;
  }

  /**
   * Crea una alerta cuando una reserva expira sin liberar la celda
   */
  async createReservationExpiredAlert(reservationId, cellId, username) {
    logger.warn(`⏰ [CreateReservationAlertHandler] Reserva expirada sin liberar: ${reservationId}`);
    
    const alertData = {
      type: 'warning',
      priority: 'medium',
      message: `Reserva de ${username} para celda ${cellId} ha expirado pero la celda sigue ocupada`,
      metadata: {
        type: 'reservation_expired',
        reservationId,
        cellId,
        username,
        timestamp: new Date().toISOString()
      },
      isActive: true,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // Expira en 24h
      createdBy: 'system_auto'
    };

    const alert = await this.systemAlertRepository.create(alertData);
    logger.info(`✅ [CreateReservationAlertHandler] Alerta de reserva expirada creada:`, alert._id);
    return alert;
  }

  /**
   * Crea una alerta cuando un usuario no se presenta (no-show)
   */
  async createNoShowAlert(reservationId, cellId, username, minutesLate) {
    logger.warn(`👻 [CreateReservationAlertHandler] No-show detectado: ${reservationId} (${minutesLate} min tarde)`);
    
    const alertData = {
      type: 'info',
      priority: 'low',
      message: `${username} no se presentó para su reserva en celda ${cellId} (${minutesLate} minutos tarde)`,
      metadata: {
        type: 'no_show',
        reservationId,
        cellId,
        username,
        minutesLate,
        timestamp: new Date().toISOString()
      },
      isActive: true,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Expira en 7 días
      createdBy: 'system_auto'
    };

    const alert = await this.systemAlertRepository.create(alertData);
    logger.info(`✅ [CreateReservationAlertHandler] Alerta de no-show creada:`, alert._id);
    return alert;
  }

  /**
   * Crea una alerta cuando se detecta una ocupación sin reserva activa
   */
  async createUnauthorizedOccupancyAlert(cellId) {
    logger.warn(`🚫 [CreateReservationAlertHandler] Ocupación no autorizada en celda: ${cellId}`);
    
    const alertData = {
      type: 'warning',
      priority: 'high',
      message: `Celda ${cellId} está ocupada sin reserva activa`,
      metadata: {
        type: 'unauthorized_occupancy',
        cellId,
        timestamp: new Date().toISOString()
      },
      isActive: true,
      expiresAt: null,
      createdBy: 'system_auto'
    };

    const alert = await this.systemAlertRepository.create(alertData);
    logger.info(`✅ [CreateReservationAlertHandler] Alerta de ocupación no autorizada creada:`, alert._id);
    return alert;
  }

  /**
   * Crea una alerta cuando hay muchas cancelaciones de un usuario
   */
  async createFrequentCancellationsAlert(username, cancellationCount) {
    logger.warn(`📊 [CreateReservationAlertHandler] Cancelaciones frecuentes: ${username} (${cancellationCount})`);
    
    const alertData = {
      type: 'info',
      priority: 'low',
      message: `Usuario ${username} ha cancelado ${cancellationCount} reservas recientemente`,
      metadata: {
        type: 'frequent_cancellations',
        username,
        cancellationCount,
        timestamp: new Date().toISOString()
      },
      isActive: true,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Expira en 30 días
      createdBy: 'system_auto'
    };

    const alert = await this.systemAlertRepository.create(alertData);
    logger.info(`✅ [CreateReservationAlertHandler] Alerta de cancelaciones frecuentes creada:`, alert._id);
    return alert;
  }
}

module.exports = CreateReservationAlertHandler;

