class RequestPasswordResetCommand {
  constructor({ email, requestIp }) {
    this.email = email;
    this.requestIp = requestIp;
  }

  validate() {
    const errors = [];

    if (!this.email) {
      errors.push('Email es requerido');
    }

    // Validación básica de formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (this.email && !emailRegex.test(this.email)) {
      errors.push('Formato de email inválido');
    }

    return errors;
  }
}

module.exports = RequestPasswordResetCommand;

