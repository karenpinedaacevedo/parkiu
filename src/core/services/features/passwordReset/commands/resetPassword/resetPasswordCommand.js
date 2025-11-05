class ResetPasswordCommand {
  constructor({ token, newPassword, requestIp }) {
    this.token = token;
    this.newPassword = newPassword;
    this.requestIp = requestIp;
  }

  validate() {
    const errors = [];

    if (!this.token) {
      errors.push('Token es requerido');
    }

    if (!this.newPassword) {
      errors.push('Nueva contraseña es requerida');
    }

    if (this.newPassword && this.newPassword.length < 6) {
      errors.push('La contraseña debe tener al menos 6 caracteres');
    }

    return errors;
  }
}

module.exports = ResetPasswordCommand;

