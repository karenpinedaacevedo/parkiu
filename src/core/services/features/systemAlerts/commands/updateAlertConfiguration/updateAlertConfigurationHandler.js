const logger = require('../../../../../utils/logger');
const UpdateAlertConfigurationCommand = require('./updateAlertConfigurationCommand');

/**
 * Handler para actualizar la configuración de alertas automáticas
 */
class UpdateAlertConfigurationHandler {
  constructor(alertConfigurationRepository, autoAlertService) {
    this.alertConfigurationRepository = alertConfigurationRepository;
    this.autoAlertService = autoAlertService;
  }

  async handle(data) {
    logger.info('📝 [UpdateAlertConfigurationHandler] Actualizando configuración de alertas');
    
    const command = new UpdateAlertConfigurationCommand(data);
    
    // Validar datos
    const errors = command.validate();
    if (errors.length > 0) {
      logger.error('❌ [UpdateAlertConfigurationHandler] Errores de validación:', errors);
      throw new Error(`Errores de validación: ${errors.join(', ')}`);
    }

    try {
      // Actualizar configuración en la BD
      const updates = {
        monitoringEnabled: command.monitoringEnabled,
        lastModifiedBy: command.updatedBy,
        lastModifiedDate: new Date()
      };

      if (command.intervalMinutes !== undefined) {
        updates.intervalMinutes = command.intervalMinutes;
      }

      if (command.occupancyThreshold !== undefined) {
        updates.occupancyThreshold = command.occupancyThreshold;
      }

      if (command.normalOccupancyThreshold !== undefined) {
        updates.normalOccupancyThreshold = command.normalOccupancyThreshold;
      }

      const updatedConfig = await this.alertConfigurationRepository.updateConfiguration(updates);
      
      // Reiniciar monitoreo para aplicar nueva configuración
      if (this.autoAlertService) {
        logger.info('🔄 [UpdateAlertConfigurationHandler] Reiniciando servicio de monitoreo');
        await this.autoAlertService.restartMonitoring();
      }
      
      logger.info('✅ [UpdateAlertConfigurationHandler] Configuración actualizada exitosamente');
      
      return {
        monitoringEnabled: updatedConfig.monitoringEnabled,
        intervalMinutes: updatedConfig.intervalMinutes,
        occupancyThreshold: updatedConfig.occupancyThreshold,
        normalOccupancyThreshold: updatedConfig.normalOccupancyThreshold,
        lastModifiedBy: updatedConfig.lastModifiedBy,
        lastModifiedDate: updatedConfig.lastModifiedDate
      };
    } catch (error) {
      logger.error('❌ [UpdateAlertConfigurationHandler] Error actualizando configuración:', error);
      throw new Error(`Error actualizando configuración: ${error.message}`);
    }
  }
}

module.exports = UpdateAlertConfigurationHandler;

