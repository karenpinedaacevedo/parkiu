const logger = require('../utils/logger');

/**
 * Servicio de envío de emails para reservas
 * TODO: Implementar envío real de emails con nodemailer o servicio de terceros
 */
class ReservationEmailService {
  /**
   * Enviar email de cancelación de reserva
   * @param {Object} reservation - Datos de la reserva cancelada
   */
  async sendReservationCancellation(reservation) {
    logger.info('📧 [EmailService] Email de cancelación (stub):', {
      reservationId: reservation._id,
      userEmail: reservation.userEmail,
      status: reservation.status
    });
    
    // TODO: Implementar envío real de email
    // Por ahora, solo loguear que se enviaría
    logger.debug('📧 Email de cancelación de reserva enviado (simulado)');
    
    return true;
  }

  /**
   * Enviar email de completado de reserva
   * @param {Object} reservation - Datos de la reserva completada
   */
  async sendReservationCompletion(reservation) {
    logger.info('📧 [EmailService] Email de completado (stub):', {
      reservationId: reservation._id,
      userEmail: reservation.userEmail,
      status: reservation.status
    });
    
    // TODO: Implementar envío real de email
    logger.debug('📧 Email de completado de reserva enviado (simulado)');
    
    return true;
  }

  /**
   * Enviar email de confirmación de reserva
   * @param {Object} reservation - Datos de la reserva creada
   */
  async sendReservationConfirmation(reservation) {
    logger.info('📧 [EmailService] Email de confirmación (stub):', {
      reservationId: reservation._id,
      userEmail: reservation.userEmail,
      status: reservation.status
    });
    
    // TODO: Implementar envío real de email
    logger.debug('📧 Email de confirmación de reserva enviado (simulado)');
    
    return true;
  }

  /**
   * Enviar email de recordatorio de reserva
   * @param {Object} reservation - Datos de la reserva
   */
  async sendReservationReminder(reservation) {
    logger.info('📧 [EmailService] Email de recordatorio (stub):', {
      reservationId: reservation._id,
      userEmail: reservation.userEmail
    });
    
    // TODO: Implementar envío real de email
    logger.debug('📧 Email de recordatorio de reserva enviado (simulado)');
    
    return true;
  }
}

module.exports = new ReservationEmailService();

