class UpdateSystemAlertCommand {
    constructor(id, data) {
        this.id = id;
        this.type = data.type;
        this.priority = data.priority;
        this.message = data.message;
        this.metadata = data.metadata;
        this.expiresAt = data.expiresAt;
    }

    validate() {
        const errors = [];
        
        if (!this.id) {
            errors.push('El ID de la alerta es requerido');
        }
        
        if (!this.message || !this.message.trim()) {
            errors.push('El mensaje es requerido');
        }
        
        const validTypes = ['error', 'warning', 'success', 'info'];
        if (this.type && !validTypes.includes(this.type)) {
            errors.push(`Tipo inválido. Debe ser uno de: ${validTypes.join(', ')}`);
        }
        
        const validPriorities = ['high', 'medium', 'low'];
        if (this.priority && !validPriorities.includes(this.priority)) {
            errors.push(`Prioridad inválida. Debe ser una de: ${validPriorities.join(', ')}`);
        }
        
        return errors;
    }
}

module.exports = UpdateSystemAlertCommand;

