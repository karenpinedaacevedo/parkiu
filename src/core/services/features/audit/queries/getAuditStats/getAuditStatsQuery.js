class GetAuditStatsQuery {
  constructor({ startDate = null, endDate = null }) {
    this.startDate = startDate;
    this.endDate = endDate;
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

module.exports = GetAuditStatsQuery;

