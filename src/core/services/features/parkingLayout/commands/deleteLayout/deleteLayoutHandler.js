const logger = require('../../../../../utils/logger');

class DeleteLayoutHandler {
  constructor(parkingLayoutRepository) {
    this.parkingLayoutRepository = parkingLayoutRepository;
  }

  async handle(command) {
    logger.info('🗑️  [DeleteLayoutHandler] Eliminando distribución');

    // Validar command
    const validationErrors = command.validate();
    if (validationErrors.length > 0) {
      throw new Error(`Errores de validación: ${validationErrors.join(', ')}`);
    }

    // Verificar que el layout existe
    const layout = await this.parkingLayoutRepository.getById(command.layoutId);

    if (!layout) {
      throw new Error('Distribución no encontrada');
    }

    // Verificar que no está activo
    if (layout.isActive) {
      throw new Error('No se puede eliminar la distribución activa');
    }

    // Eliminar
    await this.parkingLayoutRepository.delete(command.layoutId);

    logger.info('✅ Distribución eliminada exitosamente');
    return { success: true, message: 'Distribución eliminada exitosamente' };
  }
}

module.exports = DeleteLayoutHandler;

