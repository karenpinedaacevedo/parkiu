class GetAuditLogByIdQuery {
  constructor(id) {
    this.id = id;
  }

  validate() {
    const errors = [];

    if (!this.id) {
      errors.push('El ID es requerido');
    }

    // Validar formato de MongoDB ObjectId
    if (this.id && !/^[0-9a-fA-F]{24}$/.test(this.id)) {
      errors.push('El ID no es válido');
    }

    return errors;
  }
}

module.exports = GetAuditLogByIdQuery;

