const auditService = require('../../core/services/auditService');

class SystemAlertsController {
    constructor(
        getSystemAlertsHandler, 
        createSystemAlertHandler, 
        seedDefaultAlertsHandler,
        getAlertConfigurationHandler,
        updateAlertConfigurationHandler,
        deleteSystemAlertHandler,
        updateSystemAlertHandler
    ) {
        this.getSystemAlertsHandler = getSystemAlertsHandler;
        this.createSystemAlertHandler = createSystemAlertHandler;
        this.seedDefaultAlertsHandler = seedDefaultAlertsHandler;
        this.getAlertConfigurationHandler = getAlertConfigurationHandler;
        this.updateAlertConfigurationHandler = updateAlertConfigurationHandler;
        this.deleteSystemAlertHandler = deleteSystemAlertHandler;
        this.updateSystemAlertHandler = updateSystemAlertHandler;
    }

    // Alias para compatibilidad con rutas
    async getSystemAlerts(req, res) {
        return this.getAll(req, res);
    }

    async getAll(req, res) {
        try {
            const alerts = await this.getSystemAlertsHandler.handle();
            res.json({ 
                success: true,
                data: alerts
            });
        } catch (error) {
            console.error('Error al obtener alertas del sistema:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error al obtener alertas del sistema',
                error: error.message 
            });
        }
    }

    // Alias para compatibilidad con rutas
    async createSystemAlert(req, res) {
        return this.create(req, res);
    }

    async create(req, res) {
        try {
            const alertData = req.body;
            const newAlert = await this.createSystemAlertHandler.handle(alertData);
            
            // 📋 AUDITORÍA: Alerta del sistema creada
            await auditService.log({
                userId: req.user?._id || req.user?.id,
                userEmail: req.user?.email,
                userName: req.user?.username || req.user?.name,
                action: 'SYSTEM_ALERT_CREATED',
                module: 'SYSTEM_ALERTS',
                details: `Alerta creada: ${alertData.message}`,
                metadata: {
                    alertType: alertData.type,
                    priority: alertData.priority,
                    expiresAt: alertData.expiresAt
                }
            });
            
            res.status(201).json(newAlert);
        } catch (error) {
            console.error('Error al crear alerta del sistema:', error);
            
            // 📋 AUDITORÍA: Error al crear alerta
            await auditService.log({
                userId: req.user?._id || req.user?.id,
                userEmail: req.user?.email,
                userName: req.user?.username || req.user?.name,
                action: 'SYSTEM_ALERT_CREATED',
                module: 'SYSTEM_ALERTS',
                status: 'ERROR',
                details: `Error al crear alerta: ${error.message}`,
                metadata: { error: error.message }
            });
            
            res.status(500).json({ 
                message: 'Error al crear alerta del sistema',
                error: error.message 
            });
        }
    }

    // Alias para compatibilidad con rutas
    async seedDefaultAlerts(req, res) {
        return this.seedDefaults(req, res);
    }

    async seedDefaults(req, res) {
        try {
            const result = await this.seedDefaultAlertsHandler.handle();
            
            // 📋 AUDITORÍA: Alertas por defecto precargadas
            await auditService.log({
                userId: req.user?._id || req.user?.id,
                userEmail: req.user?.email,
                userName: req.user?.username || req.user?.name,
                action: 'SYSTEM_ALERTS_SEEDED',
                module: 'SYSTEM_ALERTS',
                details: `Alertas precargadas: ${result.created} creadas, ${result.skipped} omitidas`,
                metadata: {
                    created: result.created,
                    skipped: result.skipped
                }
            });
            
            res.json({ 
                success: true,
                message: result.message,
                data: result
            });
        } catch (error) {
            console.error('Error al precargar alertas por defecto:', error);
            
            // 📋 AUDITORÍA: Error al precargar alertas
            await auditService.log({
                userId: req.user?._id || req.user?.id,
                userEmail: req.user?.email,
                userName: req.user?.username || req.user?.name,
                action: 'SYSTEM_ALERTS_SEEDED',
                module: 'SYSTEM_ALERTS',
                status: 'ERROR',
                details: `Error al precargar alertas: ${error.message}`,
                metadata: { error: error.message }
            });
            
            res.status(500).json({ 
                success: false,
                message: 'Error al precargar alertas por defecto',
                error: error.message 
            });
        }
    }

    async getConfiguration(req, res) {
        try {
            const config = await this.getAlertConfigurationHandler.handle({});
            res.json({ 
                success: true,
                data: config
            });
        } catch (error) {
            console.error('Error al obtener configuración:', error);
            res.status(500).json({ 
                message: 'Error al obtener configuración',
                error: error.message 
            });
        }
    }

    async updateConfiguration(req, res) {
        try {
            const data = {
                ...req.body,
                updatedBy: req.user?.email || 'system'
            };
            
            const updatedConfig = await this.updateAlertConfigurationHandler.handle(data);
            
            // 📋 AUDITORÍA: Configuración de alertas actualizada
            await auditService.log({
                userId: req.user?._id || req.user?.id,
                userEmail: req.user?.email,
                userName: req.user?.username || req.user?.name,
                action: 'ALERT_CONFIG_UPDATED',
                module: 'SYSTEM_ALERTS',
                details: 'Configuración de monitoreo de alertas actualizada',
                metadata: {
                    monitoringEnabled: data.monitoringEnabled,
                    intervalMinutes: data.intervalMinutes,
                    occupancy: data.occupancy,
                    devices: data.devices,
                    reservations: data.reservations
                }
            });
            
            res.json({ 
                success: true,
                message: 'Configuración actualizada exitosamente',
                data: updatedConfig
            });
        } catch (error) {
            console.error('Error al actualizar configuración:', error);
            
            // 📋 AUDITORÍA: Error al actualizar configuración
            await auditService.log({
                userId: req.user?._id || req.user?.id,
                userEmail: req.user?.email,
                userName: req.user?.username || req.user?.name,
                action: 'ALERT_CONFIG_UPDATED',
                module: 'SYSTEM_ALERTS',
                status: 'ERROR',
                details: `Error al actualizar configuración: ${error.message}`,
                metadata: { error: error.message }
            });
            
            // Diferenciar entre error de validación y error del servidor
            if (error.message.includes('validación')) {
                res.status(400).json({ 
                    message: 'Error de validación',
                    error: error.message 
                });
            } else {
                res.status(500).json({ 
                    message: 'Error al actualizar configuración',
                    error: error.message 
                });
            }
        }
    }

    // Alias para compatibilidad con rutas
    async deleteSystemAlert(req, res) {
        return this.delete(req, res);
    }

    // Alias para compatibilidad con rutas
    async updateSystemAlert(req, res) {
        return this.update(req, res);
    }

    async update(req, res) {
        try {
            const { id } = req.params;
            const UpdateSystemAlertCommand = require('../../core/services/features/systemAlerts/commands/updateSystemAlert/updateSystemAlertCommand');
            const command = new UpdateSystemAlertCommand(id, req.body);
            
            const result = await this.updateSystemAlertHandler.handle(command);
            
            // 📋 AUDITORÍA: Alerta del sistema actualizada
            await auditService.log({
                userId: req.user?._id || req.user?.id,
                userEmail: req.user?.email,
                userName: req.user?.username || req.user?.name,
                action: 'SYSTEM_ALERT_UPDATED',
                module: 'SYSTEM_ALERTS',
                details: `Alerta actualizada (ID: ${id})`,
                metadata: {
                    alertId: id,
                    type: req.body.type,
                    priority: req.body.priority,
                    message: req.body.message
                }
            });
            
            res.json({
                success: true,
                message: 'Alerta actualizada exitosamente',
                data: result
            });
        } catch (error) {
            console.error('Error al actualizar alerta del sistema:', error);
            
            // 📋 AUDITORÍA: Error al actualizar alerta
            await auditService.log({
                userId: req.user?._id || req.user?.id,
                userEmail: req.user?.email,
                userName: req.user?.username || req.user?.name,
                action: 'SYSTEM_ALERT_UPDATED',
                module: 'SYSTEM_ALERTS',
                status: 'ERROR',
                details: `Error al actualizar alerta: ${error.message}`,
                metadata: { 
                    alertId: req.params.id,
                    error: error.message 
                }
            });
            
            if (error.message.includes('no encontrada')) {
                res.status(404).json({
                    success: false,
                    message: 'Alerta no encontrada',
                    error: error.message
                });
            } else if (error.message.includes('validación')) {
                res.status(400).json({
                    success: false,
                    message: 'Error de validación',
                    error: error.message
                });
            } else {
                res.status(500).json({
                    success: false,
                    message: 'Error al actualizar alerta del sistema',
                    error: error.message
                });
            }
        }
    }

    async delete(req, res) {
        try {
            const { id } = req.params;
            const DeleteSystemAlertCommand = require('../../core/services/features/systemAlerts/commands/deleteSystemAlert/deleteSystemAlertCommand');
            const command = new DeleteSystemAlertCommand(id);
            
            const result = await this.deleteSystemAlertHandler.handle(command);
            
            // 📋 AUDITORÍA: Alerta del sistema eliminada
            await auditService.log({
                userId: req.user?._id || req.user?.id,
                userEmail: req.user?.email,
                userName: req.user?.username || req.user?.name,
                action: 'SYSTEM_ALERT_DELETED',
                module: 'SYSTEM_ALERTS',
                details: `Alerta eliminada (ID: ${id})`,
                metadata: {
                    alertId: id
                }
            });
            
            res.json({
                success: true,
                message: result.message,
                deletedId: result.deletedId
            });
        } catch (error) {
            console.error('Error al eliminar alerta del sistema:', error);
            
            // 📋 AUDITORÍA: Error al eliminar alerta
            await auditService.log({
                userId: req.user?._id || req.user?.id,
                userEmail: req.user?.email,
                userName: req.user?.username || req.user?.name,
                action: 'SYSTEM_ALERT_DELETED',
                module: 'SYSTEM_ALERTS',
                status: 'ERROR',
                details: `Error al eliminar alerta: ${error.message}`,
                metadata: { 
                    alertId: req.params.id,
                    error: error.message 
                }
            });
            
            if (error.message.includes('no encontrada')) {
                res.status(404).json({
                    success: false,
                    message: 'Alerta no encontrada',
                    error: error.message
                });
            } else {
                res.status(500).json({
                    success: false,
                    message: 'Error al eliminar alerta del sistema',
                    error: error.message
                });
            }
        }
    }
}

module.exports = SystemAlertsController;

