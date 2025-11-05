const logger = require('../../../../../utils/logger');

class UpdateColorConfigHandler {
  constructor(colorConfigurationRepository) {
    this.colorConfigurationRepository = colorConfigurationRepository;
  }

  async handle(command) {
    logger.info('🎨 [UpdateColorConfigHandler] Actualizando configuración de colores');

    // Validar command
    const validationErrors = command.validate();
    if (validationErrors.length > 0) {
      throw new Error(`Errores de validación: ${validationErrors.join(', ')}`);
    }

    // Buscar configuración activa
    let config = await this.colorConfigurationRepository.getActive();

    if (!config) {
      // Si no existe, crear una nueva
      logger.info('🎨 No existe configuración, creando nueva');
      config = await this.colorConfigurationRepository.create({
        name: 'default',
        isActive: true,
        colors: command.colors,
        createdBy: command.userId,
        lastModifiedBy: command.userId
      });
    } else {
      // Actualizar existente
      logger.info('🎨 Actualizando configuración existente');
      
      // Merge de colores
      const updatedColors = {
        ...(config.colors || {}),
        ...command.colors
      };

      config = await this.colorConfigurationRepository.upsertActive({
        colors: updatedColors,
        lastModifiedBy: command.userId,
        updatedAt: new Date()
      });
    }

    logger.info('✅ Configuración de colores actualizada exitosamente');
    return config;
  }
}

module.exports = UpdateColorConfigHandler;

