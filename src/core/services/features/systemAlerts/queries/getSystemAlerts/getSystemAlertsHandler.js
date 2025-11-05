/**
 * Handler para obtener alertas activas del sistema
 * Filtra solo las alertas activas y no expiradas
 */
class GetSystemAlertsHandler {
    constructor(systemAlertRepository) {
        this.systemAlertRepository = systemAlertRepository;
    }

    async handle() {
        const alerts = await this.systemAlertRepository.getActiveAlerts();
        
        // Transformar al formato esperado por el frontend
        return alerts.map(alert => ({
            id: alert._id.toString(),
            type: alert.type,
            priority: alert.priority,
            message: alert.message,
            metadata: alert.metadata,
            createdAt: alert.createdDate.toISOString(),
            expiresAt: alert.expiresAt ? alert.expiresAt.toISOString() : null
        }));
    }
}

module.exports = GetSystemAlertsHandler;


