const logger = require('../../../../../utils/logger');

/**
 * Handler para marcar una alerta como resuelta
 */
class MarkAlertAsResolvedHandler {
  constructor(systemAlertRepository) {
    this.systemAlertRepository = systemAlertRepository;
  }

  /**
   * Ejecutar command
   * @param {MarkAlertAsResolvedCommand} command
   * @returns {Promise<Object>}
   */
  async handle(command) {
    try {
      logger.info(`Marcando alerta ${command.alertId} como resuelta`);
      
      // ✅ Usar repository en lugar de modelo directo
      const alerta = await this.systemAlertRepository.markAsResolved(command.alertId);
      
      logger.info(`✅ Alerta ${command.alertId} marcada como resuelta exitosamente`);
      
      return alerta;
    } catch (error) {
      logger.error('Error marcando alerta como resuelta:', error);
      throw error;
    }
  }
}

module.exports = MarkAlertAsResolvedHandler;

