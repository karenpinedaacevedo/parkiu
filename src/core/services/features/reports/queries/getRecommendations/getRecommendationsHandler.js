const logger = require('../../../../../utils/logger');
const RecommendationRuleRepository = require('../../../../../../infrastructure/repositories/recommendationRuleRepository');

/**
 * Handler para obtener recomendaciones del sistema
 */
class GetRecommendationsHandler {
  constructor(parkingCellRepository, userRepository) {
    this.parkingCellRepository = parkingCellRepository;
    this.userRepository = userRepository;
  }

  /**
   * Ejecutar query
   * @param {GetRecommendationsQuery} query
   * @returns {Promise<Object>}
   */
  async handle(query) {
    try {
      logger.info('🧠 Generando recomendaciones desde reglas configurables');
      
      const ruleRepo = new RecommendationRuleRepository();
      
      // Obtener estado actual del sistema
      const celdas = await this.parkingCellRepository.getAll();
      const usuariosResult = await this.userRepository.getAll();
      const usuarios = usuariosResult.users || []; // Extraer el array de usuarios
      
      const totalCells = celdas.length;
      const occupiedCells = celdas.filter(c => c.state === 'ocupado').length;
      const disabledCells = celdas.filter(c => c.state === 'inhabilitado').length;
      const occupancyRate = totalCells > 0 ? Math.round((occupiedCells / totalCells) * 100) : 0;
      const activeUsers = usuarios.filter(u => u.isActive).length;
      
      const systemState = {
        occupancyRate,
        activeUsers,
        disabledCells,
        totalCells
      };
      
      // Evaluar reglas y obtener recomendaciones
      const matchedRules = await ruleRepo.evaluateRules(systemState);
      
      // Agrupar por categoría
      const recomendaciones = {
        optimizacion: matchedRules
          .filter(r => r.category === 'optimizacion')
          .sort((a, b) => b.priority - a.priority)
          .map(r => r.message),
        mantenimiento: [],
        expansion: matchedRules
          .filter(r => r.category === 'expansion')
          .sort((a, b) => b.priority - a.priority)
          .map(r => r.message)
      };
      
      // Agregar alertas específicas de celdas inhabilitadas
      const celdasInhabilitadas = celdas.filter(c => c.state === 'inhabilitado');
      if (celdasInhabilitadas.length > 0) {
        const celdasIds = celdasInhabilitadas.map(c => `Celda #${c.idStatic}`).join(', ');
        recomendaciones.mantenimiento.push(`Atender ${celdasInhabilitadas.length} celdas inhabilitadas: ${celdasIds}`);
      } else {
        recomendaciones.mantenimiento.push('Todas las celdas están operativas');
      }
      
      logger.info(`✅ Recomendaciones generadas desde ${matchedRules.length} reglas activas`);
      
      return recomendaciones;
    } catch (error) {
      logger.error('Error generando recomendaciones:', error);
      throw new Error(`Error generando recomendaciones: ${error.message}`);
    }
  }
}

module.exports = GetRecommendationsHandler;

