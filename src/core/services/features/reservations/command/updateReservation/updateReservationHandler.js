const reservationScheduler = require('../../../../reservationScheduler');
const reservationEmailService = require('../../../../reservationEmailService');

class UpdateReservationHandler {
  constructor(reservationRepository) {
    this.reservationRepository = reservationRepository;
  }

  /**
   * Detectar cambios entre la reserva anterior y la nueva
   */
  detectChanges(oldReservation, newReservation, updateData) {
    const changes = {};

    if (updateData.startTime && oldReservation.startTime !== updateData.startTime) {
      changes['Hora de inicio'] = `Cambió de ${new Date(oldReservation.startTime).toLocaleString('es-ES')} a ${new Date(updateData.startTime).toLocaleString('es-ES')}`;
    }

    if (updateData.endTime && oldReservation.endTime !== updateData.endTime) {
      changes['Hora de finalización'] = `Cambió de ${new Date(oldReservation.endTime).toLocaleString('es-ES')} a ${new Date(updateData.endTime).toLocaleString('es-ES')}`;
    }

    if (updateData.priority && oldReservation.priority !== updateData.priority) {
      changes['Prioridad'] = `Cambió de ${oldReservation.priority} a ${updateData.priority}`;
    }

    if (updateData.status && oldReservation.status !== updateData.status) {
      changes['Estado'] = `Cambió de ${oldReservation.status} a ${updateData.status}`;
    }

    if (updateData.notes && oldReservation.notes !== updateData.notes) {
      changes['Notas'] = 'Actualizadas';
    }

    return changes;
  }

  async handle(command) {
    // Validar comando
    const validationErrors = command.validate();
    if (validationErrors.length > 0) {
      throw new Error(`Errores de validación: ${validationErrors.join(', ')}`);
    }

    // Verificar que la reserva existe y guardar el estado anterior
    const existingReservation = await this.reservationRepository.getById(command.id);
    if (!existingReservation) {
      throw new Error('Reserva no encontrada');
    }

    // Si se están cambiando las fechas, verificar disponibilidad
    if (command.startTime && command.endTime) {
      const isAvailable = await this.reservationRepository.checkAvailability(
        existingReservation.cellId,
        command.startTime,
        command.endTime,
        command.id
      );

      if (!isAvailable) {
        throw new Error('La celda no está disponible en el nuevo horario');
      }
    }

    // Actualizar la reserva
    const updateData = {
      startTime: command.startTime,
      endTime: command.endTime,
      status: command.status,
      priority: command.priority,
      notes: command.notes,
      lastModifiedBy: command.lastModifiedBy
    };

    const updatedReservation = await this.reservationRepository.update(command.id, updateData);

    // Re-programar o cancelar la reserva en el scheduler
    await reservationScheduler.rescheduleReservation(updatedReservation, existingReservation);

    // Detectar cambios y enviar email de modificación
    const changes = this.detectChanges(existingReservation, updatedReservation, updateData);
    if (Object.keys(changes).length > 0) {
      await reservationEmailService.sendReservationModification(updatedReservation, changes);
    }

    return updatedReservation;
  }
}

module.exports = UpdateReservationHandler;



