const express = require('express');
const { authMiddleware } = require('../middlewares/auth/authMiddleware');
const requirePermission = require('../middlewares/auth/requirePermission');
const { PERMISSIONS } = require('../../config/permissions');

// CQRS Imports
const RecommendationRuleController = require('../controllers/recommendationRuleController');
const RecommendationRuleRepository = require('../../infrastructure/repositories/recommendationRuleRepository');

const GetAllRulesHandler = require('../../core/services/features/recommendationRule/queries/getAll/getAllRulesHandler');
const GetRuleByIdHandler = require('../../core/services/features/recommendationRule/queries/getById/getByIdHandler');
const CreateRuleHandler = require('../../core/services/features/recommendationRule/commands/create/createRuleHandler');
const UpdateRuleHandler = require('../../core/services/features/recommendationRule/commands/update/updateRuleHandler');
const DeleteRuleHandler = require('../../core/services/features/recommendationRule/commands/delete/deleteRuleHandler');
const SeedDefaultRulesHandler = require('../../core/services/features/recommendationRule/commands/seedDefault/seedDefaultHandler');

module.exports = ({ authService, tokenBlacklist }) => {
  const router = express.Router();

  // Inicializar repository
  const recommendationRuleRepository = new RecommendationRuleRepository();

  // Inicializar handlers
  const getAllRulesHandler = new GetAllRulesHandler(recommendationRuleRepository);
  const getRuleByIdHandler = new GetRuleByIdHandler(recommendationRuleRepository);
  const createRuleHandler = new CreateRuleHandler(recommendationRuleRepository);
  const updateRuleHandler = new UpdateRuleHandler(recommendationRuleRepository);
  const deleteRuleHandler = new DeleteRuleHandler(recommendationRuleRepository);
  const seedDefaultRulesHandler = new SeedDefaultRulesHandler(recommendationRuleRepository);

  // Inicializar controller
  const recommendationRuleController = new RecommendationRuleController(
    getAllRulesHandler,
    getRuleByIdHandler,
    createRuleHandler,
    updateRuleHandler,
    deleteRuleHandler,
    seedDefaultRulesHandler
  );

  /**
   * GET /api/recommendation-rules - Obtener todas las reglas
   * Query: GetAllRulesQuery
   */
  router.get('/recommendation-rules',
    authMiddleware(authService, tokenBlacklist),
    requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM),
    (req, res) => recommendationRuleController.getAll(req, res)
  );

  /**
   * GET /api/recommendation-rules/:id - Obtener una regla específica
   * Query: GetRuleByIdQuery
   */
  router.get('/recommendation-rules/:id',
    authMiddleware(authService, tokenBlacklist),
    requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM),
    (req, res) => recommendationRuleController.getById(req, res)
  );

  /**
   * POST /api/recommendation-rules - Crear nueva regla
   * Command: CreateRuleCommand
   */
  router.post('/recommendation-rules',
    authMiddleware(authService, tokenBlacklist),
    requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM),
    (req, res) => recommendationRuleController.create(req, res)
  );

  /**
   * PUT /api/recommendation-rules/:id - Actualizar regla
   * Command: UpdateRuleCommand
   */
  router.put('/recommendation-rules/:id',
    authMiddleware(authService, tokenBlacklist),
    requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM),
    (req, res) => recommendationRuleController.update(req, res)
  );

  /**
   * DELETE /api/recommendation-rules/:id - Eliminar regla
   * Command: DeleteRuleCommand
   */
  router.delete('/recommendation-rules/:id',
    authMiddleware(authService, tokenBlacklist),
    requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM),
    (req, res) => recommendationRuleController.delete(req, res)
  );

  /**
   * POST /api/recommendation-rules/seed-default - Precargar reglas por defecto
   * Command: SeedDefaultRulesCommand
   */
  router.post('/recommendation-rules/seed-default',
    authMiddleware(authService, tokenBlacklist),
    requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM),
    (req, res) => recommendationRuleController.seedDefault(req, res)
  );

  return router;
};
