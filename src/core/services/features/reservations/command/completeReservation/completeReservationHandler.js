const reservationEmailService = require('../../../../reservationEmailService');
const CompleteReservationCommand = require('./completeReservationCommand');

class CompleteReservationHandler {
  constructor(reservationRepository) {
    this.reservationRepository = reservationRepository;
  }

  async handle(params) {
    // Crear el command (puede recibir { id } o solo id)
    const command = new CompleteReservationCommand(params.id || params);
    
    // Validar comando
    const validationErrors = command.validate();
    if (validationErrors.length > 0) {
      throw new Error(`Errores de validación: ${validationErrors.join(', ')}`);
    }

    // Verificar que la reserva existe
    const existingReservation = await this.reservationRepository.getById(command.id);
    if (!existingReservation) {
      throw new Error('Reserva no encontrada');
    }

    // Verificar que la reserva esté activa
    if (existingReservation.status !== 'activa') {
      throw new Error('Solo se pueden completar reservas activas');
    }

    // Completar la reserva
    const reservation = await this.reservationRepository.completeReservation(command.id);
    
    // Enviar email de finalización
    await reservationEmailService.sendReservationCompletion(reservation);
    
    return reservation;
  }
}

module.exports = CompleteReservationHandler;



