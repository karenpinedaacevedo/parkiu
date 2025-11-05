class CreateReservationCommand {
  constructor(data) {
    this.userId = data.userId;
    this.userName = data.userName;
    this.userEmail = data.userEmail;
    this.userPhone = data.userPhone;
    // Soportar ambos formatos: cellId (string) y cellIds (array)
    this.cellId = data.cellId; // Compatibilidad hacia atrás
    this.cellIds = data.cellIds; // Nuevo formato para múltiples celdas
    this.cellLocation = data.cellLocation;
    this.startTime = data.startTime;
    this.endTime = data.endTime;
    this.priority = data.priority || 'media';
    this.notes = data.notes;
    this.createdBy = data.createdBy;
  }

  validate() {
    const errors = [];

    if (!this.userId) {
      errors.push('El ID del usuario es requerido');
    }

    if (!this.userName) {
      errors.push('El nombre del usuario es requerido');
    }

    if (!this.userEmail) {
      errors.push('El email del usuario es requerido');
    }

    if (!this.userPhone) {
      errors.push('El teléfono del usuario es requerido');
    }

    // Validar que al menos uno de cellId o cellIds esté presente
    if (!this.cellId && (!this.cellIds || this.cellIds.length === 0)) {
      errors.push('Debe especificar al menos una celda');
    }

    // Validar cellIds si está presente
    if (this.cellIds && !Array.isArray(this.cellIds)) {
      errors.push('cellIds debe ser un array');
    }

    if (this.cellIds && Array.isArray(this.cellIds) && this.cellIds.length === 0) {
      errors.push('cellIds no puede estar vacío');
    }

    // cellLocation ya no es requerido (se puede inferir del cellId)

    if (!this.startTime) {
      errors.push('La fecha de inicio es requerida');
    }

    if (!this.endTime) {
      errors.push('La fecha de fin es requerida');
    }

    if (this.startTime && this.endTime) {
      const start = new Date(this.startTime);
      const end = new Date(this.endTime);
      
      if (start >= end) {
        errors.push('La fecha de fin debe ser posterior a la de inicio');
      }

      if (start < new Date()) {
        errors.push('La fecha de inicio no puede ser en el pasado');
      }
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

module.exports = CreateReservationCommand;
