const reservationScheduler = require('../../../../reservationScheduler');
const reservationEmailService = require('../../../../reservationEmailService');
const CancelReservationCommand = require('./cancelReservationCommand');
const logger = require('../../../../../utils/logger');

class CancelReservationHandler {
  constructor(reservationRepository) {
    this.reservationRepository = reservationRepository;
  }

  async handle(params) {
    logger.info('🔄 [Handler] Iniciando cancelación de reserva:', { params });
    
    // Crear el command (puede recibir { id } o solo id)
    const command = new CancelReservationCommand(params.id || params);
    
    logger.info('✅ [Handler] Command creado:', { commandId: command.id });
    
    // Validar comando
    const validationErrors = command.validate();
    if (validationErrors.length > 0) {
      logger.error('❌ [Handler] Errores de validación:', validationErrors);
      throw new Error(`Errores de validación: ${validationErrors.join(', ')}`);
    }

    logger.info('🔍 [Handler] Buscando reserva en BD...');
    
    // Verificar que la reserva existe
    const existingReservation = await this.reservationRepository.getById(command.id);
    
    logger.info('📦 [Handler] Reserva encontrada:', { 
      found: !!existingReservation,
      status: existingReservation?.status 
    });
    
    if (!existingReservation) {
      logger.error('❌ [Handler] Reserva no encontrada');
      throw new Error('Reserva no encontrada');
    }

    // Verificar que la reserva no esté ya cancelada
    if (existingReservation.status === 'cancelada') {
      logger.error('❌ [Handler] La reserva ya está cancelada');
      throw new Error('La reserva ya está cancelada');
    }

    logger.info('💾 [Handler] Cancelando reserva en BD...');
    
    // Cancelar la reserva en la base de datos
    const cancelledReservation = await this.reservationRepository.cancelReservation(command.id);
    
    logger.info('✅ [Handler] Reserva cancelada en BD');

    // Cancelar la reserva en el scheduler y liberar la celda
    // Pasar los datos de la reserva para verificar si debe liberar la celda
    await reservationScheduler.cancelReservation(
      cancelledReservation._id.toString(),
      cancelledReservation.cellId,
      cancelledReservation // Pasar datos para verificación precisa
    );
    
    logger.info('✅ [Handler] Scheduler actualizado');

    // Enviar email de cancelación
    await reservationEmailService.sendReservationCancellation(cancelledReservation);
    
    logger.info('✅ [Handler] Email de cancelación enviado');

    return cancelledReservation;
  }
}

module.exports = CancelReservationHandler;



