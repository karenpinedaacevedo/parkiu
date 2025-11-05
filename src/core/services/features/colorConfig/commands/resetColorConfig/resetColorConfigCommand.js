class ResetColorConfigCommand {
  constructor({ userId }) {
    this.userId = userId;
  }

  validate() {
    return []; // No hay validaciones específicas
  }
}

module.exports = ResetColorConfigCommand;

