class DeleteLayoutCommand {
  constructor({ layoutId }) {
    this.layoutId = layoutId;
  }

  validate() {
    const errors = [];

    if (!this.layoutId) {
      errors.push('layoutId es requerido');
    }

    return errors;
  }
}

module.exports = DeleteLayoutCommand;

