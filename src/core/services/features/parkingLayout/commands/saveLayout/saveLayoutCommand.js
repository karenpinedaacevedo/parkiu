class SaveLayoutCommand {
  constructor({ name, rows, cols, grid, userId }) {
    this.name = name || 'Distribución Principal';
    this.rows = rows;
    this.cols = cols;
    this.grid = grid;
    this.userId = userId;
  }

  validate() {
    const errors = [];

    if (!this.rows || !this.cols || !this.grid) {
      errors.push('rows, cols y grid son requeridos');
    }

    if (this.rows < 1 || this.rows > 30) {
      errors.push('rows debe estar entre 1 y 30');
    }

    if (this.cols < 1 || this.cols > 30) {
      errors.push('cols debe estar entre 1 y 30');
    }

    if (!Array.isArray(this.grid)) {
      errors.push('grid debe ser un array');
    }

    return errors;
  }
}

module.exports = SaveLayoutCommand;

