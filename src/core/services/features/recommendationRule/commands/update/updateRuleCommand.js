class UpdateRuleCommand {
  constructor(ruleId, data, userId) {
    this.ruleId = ruleId;
    this.data = {
      ...data,
      lastModifiedBy: userId
    };
    this.userId = userId;
  }

  validate() {
    const errors = [];
    
    if (!this.ruleId) {
      errors.push('ruleId es requerido');
    }
    
    return errors;
  }
}

module.exports = UpdateRuleCommand;

