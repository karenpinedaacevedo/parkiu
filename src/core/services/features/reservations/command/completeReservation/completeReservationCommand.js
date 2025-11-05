class CompleteReservationCommand {
  constructor(id) {
    this.id = id;
  }

  validate() {
    const errors = [];

    if (!this.id) {
      errors.push('El ID de la reserva es requerido');
    }

    return errors;
  }
}

module.exports = CompleteReservationCommand;



