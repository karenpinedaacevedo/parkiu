/**
 * Handler para crear alertas automáticas del sistema
 * Se dispara por eventos como alta ocupación, celdas con error, etc.
 */
class CreateAutoAlertHandler {
    constructor(systemAlertRepository) {
        this.systemAlertRepository = systemAlertRepository;
    }

    /**
     * Crea una alerta de alta ocupación
     * @param {number} occupancyRate - Porcentaje de ocupación actual
     * @param {number} threshold - Umbral de ocupación configurado
     */
    async createHighOccupancyAlert(occupancyRate, threshold = 90) {
        // Verificar si ya existe una alerta activa similar (evitar duplicados)
        const existingAlerts = await this.systemAlertRepository.getActiveAlerts();
        const hasHighOccupancyAlert = existingAlerts.some(
            alert => alert.metadata?.type === 'high_occupancy' && alert.isActive
        );

        if (hasHighOccupancyAlert) {
            return null; // Ya existe una alerta activa, no crear duplicado
        }

        const alertData = {
            type: 'warning',
            priority: 'high',
            message: `Alta ocupación detectada: ${occupancyRate.toFixed(1)}%. Se recomienda activar espacios adicionales si están disponibles.`,
            metadata: {
                type: 'high_occupancy',
                occupancyRate,
                threshold,
                timestamp: new Date().toISOString()
            },
            isActive: true,
            expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000), // Expira en 2 horas
            createdBy: 'system_auto'
        };

        return await this.systemAlertRepository.create(alertData);
    }

    /**
     * Crea una alerta cuando la ocupación vuelve a niveles normales
     * @param {number} occupancyRate - Porcentaje de ocupación actual
     */
    async createNormalOccupancyAlert(occupancyRate) {
        const alertData = {
            type: 'success',
            priority: 'low',
            message: `La ocupación ha vuelto a niveles normales: ${occupancyRate.toFixed(1)}%.`,
            metadata: {
                type: 'normal_occupancy',
                occupancyRate,
                timestamp: new Date().toISOString()
            },
            isActive: true,
            expiresAt: new Date(Date.now() + 30 * 60 * 1000), // Expira en 30 minutos
            createdBy: 'system_auto'
        };

        return await this.systemAlertRepository.create(alertData);
    }

    /**
     * Crea una alerta cuando una celda tiene error
     * @param {string} cellId - ID de la celda con error
     * @param {string} errorDescription - Descripción del error
     */
    async createCellErrorAlert(cellId, errorDescription = 'Celda inhabilitada') {
        const alertData = {
            type: 'error',
            priority: 'medium',
            message: `Celda ${cellId}: ${errorDescription}. Se requiere revisión.`,
            metadata: {
                type: 'cell_error',
                cellId,
                errorDescription,
                timestamp: new Date().toISOString()
            },
            isActive: true,
            expiresAt: null, // No expira hasta que se resuelva manualmente
            createdBy: 'system_auto'
        };

        return await this.systemAlertRepository.create(alertData);
    }

    /**
     * Crea una alerta informativa
     * @param {string} message - Mensaje de la alerta
     * @param {object} metadata - Metadata adicional
     */
    async createInfoAlert(message, metadata = {}) {
        const alertData = {
            type: 'info',
            priority: 'low',
            message,
            metadata: {
                type: 'system_info',
                ...metadata,
                timestamp: new Date().toISOString()
            },
            isActive: true,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // Expira en 24 horas
            createdBy: 'system_auto'
        };

        return await this.systemAlertRepository.create(alertData);
    }
}

module.exports = CreateAutoAlertHandler;

