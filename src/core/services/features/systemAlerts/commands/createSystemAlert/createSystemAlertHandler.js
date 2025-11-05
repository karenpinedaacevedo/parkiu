const socketService = require('../../../../../../infrastructure/websocket/websocketService');
const logger = require('../../../../../../core/utils/logger');

/**
 * Handler para crear una nueva alerta del sistema
 */
class CreateSystemAlertHandler {
    constructor(systemAlertRepository) {
        this.systemAlertRepository = systemAlertRepository;
    }

    async handle(data) {
        // Validar datos requeridos
        if (!data.message) {
            throw new Error('El mensaje de la alerta es requerido');
        }

        if (!data.createdBy) {
            throw new Error('El creador de la alerta es requerido');
        }

        // Validar tipo
        const validTypes = ['error', 'warning', 'success', 'info'];
        if (data.type && !validTypes.includes(data.type)) {
            throw new Error(`Tipo inválido. Debe ser uno de: ${validTypes.join(', ')}`);
        }

        // Validar prioridad
        const validPriorities = ['high', 'medium', 'low'];
        if (data.priority && !validPriorities.includes(data.priority)) {
            throw new Error(`Prioridad inválida. Debe ser una de: ${validPriorities.join(', ')}`);
        }

        // Crear alerta
        const alertData = {
            type: data.type || 'info',
            priority: data.priority || 'medium',
            message: data.message,
            metadata: data.metadata || {},
            isActive: data.isActive !== undefined ? data.isActive : true,
            expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
            createdBy: data.createdBy
        };

        const alert = await this.systemAlertRepository.create(alertData);

        // Transformar al formato esperado por el frontend
        const alertResponse = {
            id: alert._id.toString(),
            type: alert.type,
            priority: alert.priority,
            title: alert.title || 'Alerta del Sistema',
            message: alert.message,
            metadata: alert.metadata,
            createdAt: alert.createdDate.toISOString(),
            expiresAt: alert.expiresAt ? alert.expiresAt.toISOString() : null
        };

        // 🔔 Emitir evento WebSocket para notificación real-time
        try {
            socketService.emit('systemAlertCreated', {
                data: alertResponse
            });
            logger.info('🔔 Evento systemAlertCreated emitido:', { alertId: alertResponse.id });
        } catch (error) {
            logger.error('Error emitiendo evento systemAlertCreated:', error);
        }

        return alertResponse;
    }
}

module.exports = CreateSystemAlertHandler;


