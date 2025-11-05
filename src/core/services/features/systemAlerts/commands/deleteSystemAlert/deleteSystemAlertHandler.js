const logger = require('../../../../../../core/utils/logger');
const socketService = require('../../../../../../infrastructure/websocket/websocketService');

class DeleteSystemAlertHandler {
    constructor(systemAlertRepository) {
        this.systemAlertRepository = systemAlertRepository;
    }

    async handle(command) {
        logger.info('🗑️  [DeleteSystemAlertHandler] Eliminando alerta del sistema:', { id: command.id });

        // Validar comando
        const validationErrors = command.validate();
        if (validationErrors.length > 0) {
            throw new Error(`Errores de validación: ${validationErrors.join(', ')}`);
        }

        // Verificar que la alerta existe
        const alert = await this.systemAlertRepository.getById(command.id);
        if (!alert) {
            throw new Error('Alerta no encontrada');
        }

        // Eliminar alerta
        await this.systemAlertRepository.delete(command.id);

        logger.info('✅ [DeleteSystemAlertHandler] Alerta eliminada exitosamente');

        const response = {
            success: true,
            message: 'Alerta eliminada exitosamente',
            deletedId: command.id
        };

        // 🔔 Emitir evento WebSocket para notificación real-time
        try {
            socketService.emit('systemAlertDeleted', {
                deletedId: command.id
            });
            logger.info('🔔 Evento systemAlertDeleted emitido:', { deletedId: command.id });
        } catch (error) {
            logger.error('Error emitiendo evento systemAlertDeleted:', error);
        }

        return response;
    }
}

module.exports = DeleteSystemAlertHandler;


