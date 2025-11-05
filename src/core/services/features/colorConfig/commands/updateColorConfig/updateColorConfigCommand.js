class UpdateColorConfigCommand {
  constructor({ colors, userId }) {
    this.colors = colors;
    this.userId = userId;
  }

  validate() {
    const errors = [];

    if (!this.colors || typeof this.colors !== 'object') {
      errors.push('colors es requerido y debe ser un objeto');
    }

    return errors;
  }
}

module.exports = UpdateColorConfigCommand;

