const logger = require('../../../../../utils/logger');
const ParkingCell = require('../../../../../../infrastructure/database/models/ParkingCell');

class ActivateLayoutHandler {
  constructor(parkingLayoutRepository, parkingCellRepository) {
    this.parkingLayoutRepository = parkingLayoutRepository;
    this.parkingCellRepository = parkingCellRepository;
  }

  async handle(command) {
    logger.info('🔄 [ActivateLayoutHandler] Activando distribución');

    // Validar command
    const validationErrors = command.validate();
    if (validationErrors.length > 0) {
      throw new Error(`Errores de validación: ${validationErrors.join(', ')}`);
    }

    // Verificar que el layout existe
    const layoutToActivate = await this.parkingLayoutRepository.getById(command.layoutId);
    if (!layoutToActivate) {
      throw new Error('Distribución no encontrada');
    }

    // Desactivar todas las distribuciones
    await this.parkingLayoutRepository.deactivateAll(command.userId);

    // Activar la seleccionada
    const layout = await this.parkingLayoutRepository.activate(command.layoutId, command.userId);

    if (!layout) {
      throw new Error('Error al activar la distribución');
    }

    // Sincronizar con ParkingCell
    await this.syncParkingCells(layout.grid, command.userId);

    logger.info('✅ Distribución activada exitosamente');
    return layout;
  }

  /**
   * Sincronizar grid con ParkingCell
   * Reutiliza la misma lógica que SaveLayout
   */
  async syncParkingCells(grid, userId) {
    try {
      const parkingCells = grid.filter(cell => cell.type === 'parking');
      const existingCells = await ParkingCell.find({});
      const existingCellNumbers = new Set(existingCells.map(c => c.idStatic));
      const newCellNumbers = new Set(parkingCells.map(c => c.cellNumber.toString()));

      const cellsToCreate = parkingCells.filter(
        cell => !existingCellNumbers.has(cell.cellNumber.toString())
      );

      for (const cell of cellsToCreate) {
        const newCell = new ParkingCell({
          idStatic: cell.cellNumber.toString(),
          state: 'disponible',
          type: 'estacionamiento',
          createdBy: userId,
          lastModifiedBy: userId
        });
        await newCell.save();
      }

      const cellsToDisable = existingCells.filter(
        cell => !newCellNumbers.has(cell.idStatic)
      );

      for (const cell of cellsToDisable) {
        cell.state = 'inhabilitado';
        cell.lastModifiedBy = userId;
        await cell.save();
      }

      logger.info(`✅ Sincronización completada: ${cellsToCreate.length} creadas, ${cellsToDisable.length} inhabilitadas`);
    } catch (error) {
      logger.error('❌ Error sincronizando celdas:', error);
      throw error;
    }
  }
}

module.exports = ActivateLayoutHandler;

