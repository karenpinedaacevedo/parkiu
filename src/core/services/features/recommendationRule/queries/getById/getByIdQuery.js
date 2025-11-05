class GetRuleByIdQuery {
  constructor({ ruleId }) {
    this.ruleId = ruleId;
  }

  validate() {
    const errors = [];
    if (!this.ruleId) {
      errors.push('ruleId es requerido');
    }
    return errors;
  }
}

module.exports = GetRuleByIdQuery;

