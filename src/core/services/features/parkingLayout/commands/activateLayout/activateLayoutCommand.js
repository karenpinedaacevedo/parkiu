class ActivateLayoutCommand {
  constructor({ layoutId, userId }) {
    this.layoutId = layoutId;
    this.userId = userId;
  }

  validate() {
    const errors = [];

    if (!this.layoutId) {
      errors.push('layoutId es requerido');
    }

    return errors;
  }
}

module.exports = ActivateLayoutCommand;

