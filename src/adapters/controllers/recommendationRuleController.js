const GetAllRulesQuery = require('../../core/services/features/recommendationRule/queries/getAll/getAllRulesQuery');
const GetRuleByIdQuery = require('../../core/services/features/recommendationRule/queries/getById/getByIdQuery');
const CreateRuleCommand = require('../../core/services/features/recommendationRule/commands/create/createRuleCommand');
const UpdateRuleCommand = require('../../core/services/features/recommendationRule/commands/update/updateRuleCommand');
const DeleteRuleCommand = require('../../core/services/features/recommendationRule/commands/delete/deleteRuleCommand');
const SeedDefaultRulesCommand = require('../../core/services/features/recommendationRule/commands/seedDefault/seedDefaultCommand');
const logger = require('../../core/utils/logger');

/**
 * Controlador CQRS para gestión de reglas de recomendación
 */
class RecommendationRuleController {
  constructor(
    getAllRulesHandler,
    getRuleByIdHandler,
    createRuleHandler,
    updateRuleHandler,
    deleteRuleHandler,
    seedDefaultRulesHandler
  ) {
    this.getAllRulesHandler = getAllRulesHandler;
    this.getRuleByIdHandler = getRuleByIdHandler;
    this.createRuleHandler = createRuleHandler;
    this.updateRuleHandler = updateRuleHandler;
    this.deleteRuleHandler = deleteRuleHandler;
    this.seedDefaultRulesHandler = seedDefaultRulesHandler;
  }

  /**
   * GET /api/recommendation-rules
   */
  async getAll(req, res) {
    try {
      const query = new GetAllRulesQuery(req.query);
      const result = await this.getAllRulesHandler.handle(query);

      res.status(200).json({
        success: true,
        data: result.rules,
        pagination: result.pagination,
        message: 'Reglas obtenidas exitosamente'
      });
    } catch (error) {
      logger.error('Error obteniendo reglas:', error);
      res.status(500).json({
        success: false,
        message: 'Error obteniendo reglas de recomendación'
      });
    }
  }

  /**
   * GET /api/recommendation-rules/:id
   */
  async getById(req, res) {
    try {
      const query = new GetRuleByIdQuery({ ruleId: req.params.id });
      const rule = await this.getRuleByIdHandler.handle(query);

      res.status(200).json({
        success: true,
        data: rule,
        message: 'Regla obtenida exitosamente'
      });
    } catch (error) {
      logger.error('Error obteniendo regla:', error);
      
      if (error.message === 'Regla no encontrada') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error obteniendo regla'
      });
    }
  }

  /**
   * POST /api/recommendation-rules
   */
  async create(req, res) {
    try {
      const userId = req.user?.id || req.user?._id || 'admin';
      const command = new CreateRuleCommand(req.body, userId);
      const rule = await this.createRuleHandler.handle(command);

      res.status(201).json({
        success: true,
        data: rule,
        message: 'Regla creada exitosamente'
      });
    } catch (error) {
      logger.error('Error creando regla:', error);
      res.status(400).json({
        success: false,
        message: error.message || 'Error creando regla'
      });
    }
  }

  /**
   * PUT /api/recommendation-rules/:id
   */
  async update(req, res) {
    try {
      const userId = req.user?.id || req.user?._id || 'admin';
      const command = new UpdateRuleCommand(req.params.id, req.body, userId);
      const rule = await this.updateRuleHandler.handle(command);

      res.status(200).json({
        success: true,
        data: rule,
        message: 'Regla actualizada exitosamente'
      });
    } catch (error) {
      logger.error('Error actualizando regla:', error);
      
      if (error.message === 'Regla no encontrada') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(400).json({
        success: false,
        message: error.message || 'Error actualizando regla'
      });
    }
  }

  /**
   * DELETE /api/recommendation-rules/:id
   */
  async delete(req, res) {
    try {
      const command = new DeleteRuleCommand(req.params.id);
      await this.deleteRuleHandler.handle(command);

      res.status(200).json({
        success: true,
        message: 'Regla eliminada exitosamente'
      });
    } catch (error) {
      logger.error('Error eliminando regla:', error);
      
      if (error.message === 'Regla no encontrada') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error eliminando regla'
      });
    }
  }

  /**
   * POST /api/recommendation-rules/seed
   */
  async seedDefault(req, res) {
    try {
      const command = new SeedDefaultRulesCommand();
      await this.seedDefaultRulesHandler.handle(command);

      res.status(200).json({
        success: true,
        message: 'Reglas por defecto precargadas exitosamente'
      });
    } catch (error) {
      logger.error('Error precargando reglas:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error precargando reglas por defecto'
      });
    }
  }
}

module.exports = RecommendationRuleController;
