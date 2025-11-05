const logger = require('../../../../../../core/utils/logger');
const socketService = require('../../../../../../infrastructure/websocket/websocketService');

class UpdateSystemAlertHandler {
    constructor(systemAlertRepository) {
        this.systemAlertRepository = systemAlertRepository;
    }

    async handle(command) {
        logger.info('📝 [UpdateSystemAlertHandler] Actualizando alerta del sistema:', { id: command.id });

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

        // Actualizar alerta
        const updatedData = {
            type: command.type,
            priority: command.priority,
            message: command.message,
            metadata: command.metadata,
            expiresAt: command.expiresAt,
            lastModifiedDate: new Date()
        };

        const updatedAlert = await this.systemAlertRepository.update(command.id, updatedData);

        logger.info('✅ [UpdateSystemAlertHandler] Alerta actualizada exitosamente');

        // Transformar al formato esperado por el frontend
        const alertResponse = {
            id: updatedAlert._id.toString(),
            type: updatedAlert.type,
            priority: updatedAlert.priority,
            title: updatedAlert.title || 'Alerta del Sistema',
            message: updatedAlert.message,
            metadata: updatedAlert.metadata,
            createdAt: updatedAlert.createdDate.toISOString(),
            expiresAt: updatedAlert.expiresAt ? updatedAlert.expiresAt.toISOString() : null
        };

        // 🔔 Emitir evento WebSocket para notificación real-time
        try {
            socketService.emit('systemAlertUpdated', {
                data: alertResponse
            });
            logger.info('🔔 Evento systemAlertUpdated emitido:', { alertId: alertResponse.id });
        } catch (error) {
            logger.error('Error emitiendo evento systemAlertUpdated:', error);
        }

        return alertResponse;
    }
}

module.exports = UpdateSystemAlertHandler;

