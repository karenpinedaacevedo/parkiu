const logger = require('../../../../../utils/logger');

/**
 * Handler para obtener alertas activas del sistema
 */
class GetAlertsHandler {
  constructor(systemAlertRepository) {
    this.systemAlertRepository = systemAlertRepository;
  }

  /**
   * Ejecutar query
   * @param {GetAlertsQuery} query
   * @returns {Promise<Array>}
   */
  async handle(query) {
    try {
      logger.info('Obteniendo alertas del sistema');
      
      // Obtener alertas activas del repository
      const alertasDB = await this.systemAlertRepository.getActiveAlerts(query.limit);
      
      // Mapear prioridades y tipos al formato esperado por el frontend
      const priorityMap = {
        'high': 'critica',
        'medium': 'advertencia',
        'low': 'info'
      };
      
      const typeMap = {
        'error': 'critica',
        'warning': 'advertencia',
        'success': 'info',
        'info': 'info'
      };
      
      const alertas = alertasDB.map(alerta => ({
        id: alerta._id.toString(),
        tipo: typeMap[alerta.type] || 'info',
        prioridad: priorityMap[alerta.priority] || 'info',
        titulo: alerta.message.split(':')[0] || alerta.message,
        descripcion: alerta.message,
        fecha: alerta.createdDate.toISOString(),
        resuelta: !alerta.isActive,
        metadata: alerta.metadata
      }));
      
      // Si no hay alertas en la DB, mostrar mensaje informativo
      if (alertas.length === 0) {
        alertas.push({
          id: 'default',
          tipo: 'info',
          prioridad: 'low',
          titulo: 'Sistema operando normalmente',
          descripcion: 'No se han detectado problemas en el sistema',
          fecha: new Date().toISOString(),
          resuelta: false
        });
      }
      
      logger.info(`Alertas obtenidas: ${alertas.length} alertas activas`);
      
      return alertas;
    } catch (error) {
      logger.error('Error obteniendo alertas:', error);
      throw new Error(`Error obteniendo alertas: ${error.message}`);
    }
  }
}

module.exports = GetAlertsHandler;

