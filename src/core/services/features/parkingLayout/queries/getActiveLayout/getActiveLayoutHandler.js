const logger = require('../../../../../utils/logger');

class GetActiveLayoutHandler {
  constructor(parkingLayoutRepository) {
    this.parkingLayoutRepository = parkingLayoutRepository;
  }

  async handle(query) {
    logger.info('📐 [GetActiveLayoutHandler] Obteniendo distribución activa');

    const layout = await this.parkingLayoutRepository.getActive();

    if (!layout) {
      throw new Error('No se encontró una distribución activa');
    }

    logger.info('✅ Distribución activa obtenida');
    return layout;
  }
}

module.exports = GetActiveLayoutHandler;

