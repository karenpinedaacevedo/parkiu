class GetActiveUsersQuery {
  constructor({ limit = 10 }) {
    this.limit = limit;
  }

  validate() {
    const errors = [];

    if (this.limit < 1 || this.limit > 100) {
      errors.push('El límite debe estar entre 1 y 100');
    }

    return errors;
  }
}

module.exports = GetActiveUsersQuery;

