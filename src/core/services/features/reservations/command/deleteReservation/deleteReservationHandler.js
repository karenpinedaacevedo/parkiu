const reservationScheduler = require('../../../../reservationScheduler');

class DeleteReservationHandler {
  constructor(reservationRepository) {
    this.reservationRepository = reservationRepository;
  }

  async handle(command) {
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

    // Guardar los datos de la reserva antes de eliminar
    const cellId = existingReservation.cellId;
    const reservationId = existingReservation._id.toString();
    const reservationData = {
      startTime: existingReservation.startTime,
      endTime: existingReservation.endTime
    };

    // Eliminar la reserva de la base de datos
    await this.reservationRepository.delete(command.id);

    // Cancelar la reserva en el scheduler y liberar la celda
    // Pasar los datos para verificar si debe liberar la celda
    await reservationScheduler.cancelReservation(reservationId, cellId, reservationData);

    return true;
  }
}

module.exports = DeleteReservationHandler;



