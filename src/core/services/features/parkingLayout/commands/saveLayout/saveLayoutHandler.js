const logger = require('../../../../../utils/logger');
const ParkingCell = require('../../../../../../infrastructure/database/models/ParkingCell');

class SaveLayoutHandler {
  constructor(parkingLayoutRepository, parkingCellRepository) {
    this.parkingLayoutRepository = parkingLayoutRepository;
    this.parkingCellRepository = parkingCellRepository;
  }

  async handle(command) {
    logger.info('💾 [SaveLayoutHandler] Guardando nueva distribución');

    // Validar command
    const validationErrors = command.validate();
    if (validationErrors.length > 0) {
      throw new Error(`Errores de validación: ${validationErrors.join(', ')}`);
    }

    // Desactivar layout actual
    await this.parkingLayoutRepository.deactivateAll(command.userId);

    // Crear nueva distribución
    const newLayout = await this.parkingLayoutRepository.create({
      name: command.name,
      rows: command.rows,
      cols: command.cols,
      grid: command.grid,
      isActive: true,
      createdBy: command.userId,
      lastModifiedBy: command.userId
    });

    // Sincronizar con ParkingCell
    await this.syncParkingCells(command.grid, command.userId);

    logger.info('✅ Distribución guardada exitosamente');
    return newLayout;
  }

  /**
   * Sincronizar grid con ParkingCell
   * Crea/actualiza SOLO las celdas de ESTACIONAMIENTO (no especiales)
   */
  async syncParkingCells(grid, userId) {
    try {
      // Filtrar SOLO las celdas de tipo 'parking'
      const parkingCells = grid.filter(cell => cell.type === 'parking');

      // Obtener todas las celdas existentes
      const existingCells = await ParkingCell.find({});
      const existingCellNumbers = new Set(existingCells.map(c => c.idStatic));

      // Números de celdas en el nuevo layout
      const newCellNumbers = new Set(parkingCells.map(c => c.cellNumber.toString()));

      // Crear nuevas celdas que no existen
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

      // Inhabilitar celdas que ya no están en el layout
      const cellsToDisable = existingCells.filter(
        cell => !newCellNumbers.has(cell.idStatic)
      );

      for (const cell of cellsToDisable) {
        cell.state = 'inhabilitado';
        cell.lastModifiedBy = userId;
        await cell.save();
      }

      logger.info(`✅ Sincronización completada: ${cellsToCreate.length} creadas, ${cellsToDisable.length} inhabilitadas`);
      logger.info('   NOTA: Las celdas especiales (entrada/salida) NO se guardan en parkingcells');
    } catch (error) {
      logger.error('❌ Error sincronizando celdas:', error);
      throw error;
    }
  }
}

module.exports = SaveLayoutHandler;

