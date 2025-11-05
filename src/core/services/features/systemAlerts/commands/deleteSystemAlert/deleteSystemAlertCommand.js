class DeleteSystemAlertCommand {
    constructor(id) {
        this.id = id;
    }

    validate() {
        const errors = [];
        
        if (!this.id) {
            errors.push('El ID de la alerta es requerido');
        }
        
        return errors;
    }
}

module.exports = DeleteSystemAlertCommand;


