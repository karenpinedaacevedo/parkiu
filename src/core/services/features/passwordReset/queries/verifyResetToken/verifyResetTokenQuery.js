class VerifyResetTokenQuery {
  constructor({ token }) {
    this.token = token;
  }

  validate() {
    const errors = [];
    if (!this.token) {
      errors.push('Token es requerido');
    }
    return errors;
  }
}

module.exports = VerifyResetTokenQuery;

