const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middlewares/auth/authMiddleware');
const requirePermission = require('../middlewares/auth/requirePermission');
const { PERMISSIONS } = require('../../config/permissions');

// CQRS Imports
const LayoutController = require('../controllers/layoutController');
const ParkingLayoutRepository = require('../../infrastructure/repositories/parkingLayoutRepository');
const ParkingCellRepository = require('../../infrastructure/repositories/parkingCellRepository');

const GetActiveLayoutHandler = require('../../core/services/features/parkingLayout/queries/getActiveLayout/getActiveLayoutHandler');
const GetAllLayoutsHandler = require('../../core/services/features/parkingLayout/queries/getAllLayouts/getAllLayoutsHandler');
const SaveLayoutHandler = require('../../core/services/features/parkingLayout/commands/saveLayout/saveLayoutHandler');
const ActivateLayoutHandler = require('../../core/services/features/parkingLayout/commands/activateLayout/activateLayoutHandler');
const DeleteLayoutHandler = require('../../core/services/features/parkingLayout/commands/deleteLayout/deleteLayoutHandler');

// Inicializar repositorios
const parkingLayoutRepository = new ParkingLayoutRepository();
const parkingCellRepository = new ParkingCellRepository();

// Inicializar handlers
const getActiveLayoutHandler = new GetActiveLayoutHandler(parkingLayoutRepository);
const getAllLayoutsHandler = new GetAllLayoutsHandler(parkingLayoutRepository);
const saveLayoutHandler = new SaveLayoutHandler(parkingLayoutRepository, parkingCellRepository);
const activateLayoutHandler = new ActivateLayoutHandler(parkingLayoutRepository, parkingCellRepository);
const deleteLayoutHandler = new DeleteLayoutHandler(parkingLayoutRepository);

// Inicializar controller
const layoutController = new LayoutController(
  getActiveLayoutHandler,
  getAllLayoutsHandler,
  saveLayoutHandler,
  activateLayoutHandler,
  deleteLayoutHandler
);

module.exports = ({ authService, tokenBlacklist }) => {
  // Middleware de autenticación para todas las rutas
  router.use(authMiddleware(authService, tokenBlacklist));

  // POST / - Guardar nueva distribución
  // Command: SaveLayoutCommand
  router.post(
    '/',
    requirePermission(PERMISSIONS.CAN_MANAGE_CELLS),
    (req, res) => layoutController.saveLayout(req, res)
  );

  // GET /active - Obtener distribución activa
  // Query: GetActiveLayoutQuery
  router.get(
    '/active',
    authMiddleware(authService, tokenBlacklist),
    (req, res) => layoutController.getActiveLayout(req, res)
  );

  // GET / - Obtener todas las distribuciones
  // Query: GetAllLayoutsQuery
  router.get(
    '/',
    requirePermission(PERMISSIONS.CAN_VIEW_REPORTS),
    (req, res) => layoutController.getAllLayouts(req, res)
  );

  // PUT /:id/activate - Activar una distribución específica
  // Command: ActivateLayoutCommand
  router.put(
    '/:id/activate',
    requirePermission(PERMISSIONS.CAN_MANAGE_CELLS),
    (req, res) => layoutController.activateLayout(req, res)
  );

  // DELETE /:id - Eliminar una distribución
  // Command: DeleteLayoutCommand
  router.delete(
    '/:id',
    requirePermission(PERMISSIONS.CAN_MANAGE_CELLS),
    (req, res) => layoutController.deleteLayout(req, res)
  );

  return router;
};
