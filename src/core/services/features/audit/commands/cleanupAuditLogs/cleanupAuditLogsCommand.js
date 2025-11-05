class CleanupAuditLogsCommand {
  constructor(days = 90) {
    this.days = days;
  }

  validate() {
    const errors = [];

    if (this.days < 1) {
      errors.push('Los días deben ser mayor a 0');
    }

    if (this.days > 365) {
      errors.push('Los días no pueden ser mayores a 365');
    }

    return errors;
  }
}

module.exports = CleanupAuditLogsCommand;

