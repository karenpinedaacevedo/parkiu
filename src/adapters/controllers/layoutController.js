const GetActiveLayoutQuery = require('../../core/services/features/parkingLayout/queries/getActiveLayout/getActiveLayoutQuery');
const GetAllLayoutsQuery = require('../../core/services/features/parkingLayout/queries/getAllLayouts/getAllLayoutsQuery');
const SaveLayoutCommand = require('../../core/services/features/parkingLayout/commands/saveLayout/saveLayoutCommand');
const ActivateLayoutCommand = require('../../core/services/features/parkingLayout/commands/activateLayout/activateLayoutCommand');
const DeleteLayoutCommand = require('../../core/services/features/parkingLayout/commands/deleteLayout/deleteLayoutCommand');
const logger = require('../../core/utils/logger');

/**
 * Controlador CQRS para gestión de distribuciones de estacionamiento
 */
class LayoutController {
  constructor(
    getActiveLayoutHandler,
    getAllLayoutsHandler,
    saveLayoutHandler,
    activateLayoutHandler,
    deleteLayoutHandler
  ) {
    this.getActiveLayoutHandler = getActiveLayoutHandler;
    this.getAllLayoutsHandler = getAllLayoutsHandler;
    this.saveLayoutHandler = saveLayoutHandler;
    this.activateLayoutHandler = activateLayoutHandler;
    this.deleteLayoutHandler = deleteLayoutHandler;
  }

  /**
   * Guardar nueva distribución
   * POST /api/layout
   */
  async saveLayout(req, res) {
    try {
      const command = new SaveLayoutCommand({
        name: req.body.name,
        rows: req.body.rows,
        cols: req.body.cols,
        grid: req.body.grid,
        userId: req.user?.email || 'system'
      });

      const layout = await this.saveLayoutHandler.handle(command);

      return res.status(201).json({
        success: true,
        message: 'Distribución guardada exitosamente',
        data: layout
      });
    } catch (error) {
      logger.error('Error guardando distribución:', error);
      return res.status(400).json({
        success: false,
        message: error.message || 'Error al guardar la distribución'
      });
    }
  }

  /**
   * Obtener distribución activa
   * GET /api/layout/active
   */
  async getActiveLayout(req, res) {
    try {
      const query = new GetActiveLayoutQuery();
      const layout = await this.getActiveLayoutHandler.handle(query);

      return res.status(200).json({
        success: true,
        data: layout
      });
    } catch (error) {
      logger.error('Error obteniendo distribución activa:', error);
      return res.status(404).json({
        success: false,
        message: error.message || 'No se encontró una distribución activa'
      });
    }
  }

  /**
   * Obtener todas las distribuciones
   * GET /api/layout
   */
  async getAllLayouts(req, res) {
    try {
      const query = new GetAllLayoutsQuery({
        limit: req.query.limit ? parseInt(req.query.limit) : 10
      });

      const layouts = await this.getAllLayoutsHandler.handle(query);

      return res.status(200).json({
        success: true,
        data: layouts
      });
    } catch (error) {
      logger.error('Error obteniendo distribuciones:', error);
      return res.status(500).json({
        success: false,
        message: 'Error al obtener las distribuciones'
      });
    }
  }

  /**
   * Activar una distribución existente
   * PUT /api/layout/:id/activate
   */
  async activateLayout(req, res) {
    try {
      const command = new ActivateLayoutCommand({
        layoutId: req.params.id,
        userId: req.user?.email || 'system'
      });

      const layout = await this.activateLayoutHandler.handle(command);

      return res.status(200).json({
        success: true,
        message: 'Distribución activada exitosamente',
        data: layout
      });
    } catch (error) {
      logger.error('Error activando distribución:', error);
      return res.status(400).json({
        success: false,
        message: error.message || 'Error al activar la distribución'
      });
    }
  }

  /**
   * Eliminar una distribución
   * DELETE /api/layout/:id
   */
  async deleteLayout(req, res) {
    try {
      const command = new DeleteLayoutCommand({
        layoutId: req.params.id
      });

      const result = await this.deleteLayoutHandler.handle(command);

      return res.status(200).json({
        success: true,
        message: result.message
      });
    } catch (error) {
      logger.error('Error eliminando distribución:', error);
      return res.status(400).json({
        success: false,
        message: error.message || 'Error al eliminar la distribución'
      });
    }
  }
}

module.exports = LayoutController;
