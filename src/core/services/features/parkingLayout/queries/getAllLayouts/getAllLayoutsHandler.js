const logger = require('../../../../../utils/logger');

class GetAllLayoutsHandler {
  constructor(parkingLayoutRepository) {
    this.parkingLayoutRepository = parkingLayoutRepository;
  }

  async handle(query) {
    logger.info('📐 [GetAllLayoutsHandler] Obteniendo todas las distribuciones');

    const layouts = await this.parkingLayoutRepository.getAll(query.limit);

    logger.info(`✅ ${layouts.length} distribuciones obtenidas`);
    return layouts;
  }
}

module.exports = GetAllLayoutsHandler;

