class CreateRuleCommand {
  constructor(data, userId) {
    this.data = {
      ...data,
      createdBy: userId
    };
    this.userId = userId;
  }

  validate() {
    const errors = [];
    
    if (!this.data.name) {
      errors.push('name es requerido');
    }
    
    if (!this.data.category) {
      errors.push('category es requerida');
    }
    
    return errors;
  }
}

module.exports = CreateRuleCommand;

