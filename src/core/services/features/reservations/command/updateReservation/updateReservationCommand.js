class UpdateReservationCommand {
  constructor(id, data) {
    this.id = id;
    this.startTime = data.startTime;
    this.endTime = data.endTime;
    this.status = data.status;
    this.priority = data.priority;
    this.notes = data.notes;
    this.lastModifiedBy = data.lastModifiedBy;
  }

  validate() {
    const errors = [];

    if (!this.id) {
      errors.push('El ID de la reserva es requerido');
    }

    if (this.startTime && this.endTime) {
      const start = new Date(this.startTime);
      const end = new Date(this.endTime);
      
      if (start >= end) {
        errors.push('La fecha de fin debe ser posterior a la de inicio');
      }
    }

    if (this.status && !['activa', 'completada', 'cancelada', 'expirada'].includes(this.status)) {
      errors.push('El estado debe ser: activa, completada, cancelada o expirada');
    }

    if (this.priority && !['baja', 'media', 'alta', 'urgente'].includes(this.priority)) {
      errors.push('La prioridad debe ser: baja, media, alta o urgente');
    }

    if (this.notes && this.notes.length > 500) {
      errors.push('Las notas no pueden exceder 500 caracteres');
    }

    return errors;
  }
}

module.exports = UpdateReservationCommand;



