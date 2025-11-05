/**
 * Handler para precargar alertas del sistema por defecto
 * Solo se ejecuta si no hay alertas en el sistema
 */
class SeedDefaultAlertsHandler {
    constructor(systemAlertRepository) {
        this.systemAlertRepository = systemAlertRepository;
    }

    async handle() {
        // Verificar si ya existen alertas
        const existingCount = await this.systemAlertRepository.countActive();
        
        if (existingCount > 0) {
            return {
                created: 0,
                skipped: existingCount,
                message: 'Ya existen alertas en el sistema. No se precargaron nuevas alertas.'
            };
        }

        const now = new Date();
        const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

        // Alertas por defecto
        const defaultAlerts = [
            {
                type: 'success',
                priority: 'low',
                message: '¡Bienvenido a Parkiu! El sistema está funcionando correctamente.',
                metadata: {
                    category: 'welcome',
                    version: '2.0.0'
                },
                isActive: true,
                expiresAt: null,
                createdBy: 'system'
            },
            {
                type: 'info',
                priority: 'medium',
                message: 'Recuerda revisar periódicamente el estado de las celdas de estacionamiento.',
                metadata: {
                    category: 'maintenance',
                    frequency: 'weekly'
                },
                isActive: true,
                expiresAt: null,
                createdBy: 'system'
            },
            {
                type: 'info',
                priority: 'low',
                message: 'Las sugerencias de horarios se actualizan automáticamente con base en el historial de ocupación.',
                metadata: {
                    category: 'feature',
                    feature: 'hour-suggestions'
                },
                isActive: true,
                expiresAt: nextWeek,
                createdBy: 'system'
            },
            {
                type: 'warning',
                priority: 'medium',
                message: 'Se recomienda configurar alertas automáticas para monitorear la ocupación del parqueadero.',
                metadata: {
                    category: 'recommendation',
                    action: 'enable_auto_alerts'
                },
                isActive: true,
                expiresAt: nextWeek,
                createdBy: 'system'
            }
        ];

        // Crear todas las alertas
        const createdAlerts = [];
        for (const alertData of defaultAlerts) {
            const alert = await this.systemAlertRepository.create(alertData);
            createdAlerts.push(alert);
        }

        return {
            created: createdAlerts.length,
            skipped: 0,
            message: `${createdAlerts.length} alertas precargadas exitosamente`,
            alerts: createdAlerts.map(alert => ({
                id: alert._id.toString(),
                type: alert.type,
                priority: alert.priority,
                message: alert.message
            }))
        };
    }
}

module.exports = SeedDefaultAlertsHandler;


