class ExportAuditLogsCommand {
  constructor({
    userId = null,
    userEmail = null,
    action = null,
    module = null,
    success = undefined,
    startDate = null,
    endDate = null,
    search = null
  }) {
    this.userId = userId;
    this.userEmail = userEmail;
    this.action = action;
    this.module = module;
    this.success = success;
    this.startDate = startDate;
    this.endDate = endDate;
    this.search = search;
  }

  validate() {
    const errors = [];

    if (this.startDate && this.endDate) {
      const start = new Date(this.startDate);
      const end = new Date(this.endDate);
      
      if (start > end) {
        errors.push('La fecha de inicio debe ser anterior a la fecha de fin');
      }
    }

    return errors;
  }
}

module.exports = ExportAuditLogsCommand;

