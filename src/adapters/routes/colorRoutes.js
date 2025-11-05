const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middlewares/auth/authMiddleware');
const requirePermission = require('../middlewares/auth/requirePermission');
const { PERMISSIONS } = require('../../config/permissions');

// CQRS Imports
const ColorConfigController = require('../controllers/colorConfigController');
const ColorConfigurationRepository = require('../../infrastructure/repositories/colorConfigurationRepository');
const GetActiveColorConfigHandler = require('../../core/services/features/colorConfig/queries/getActiveColorConfig/getActiveColorConfigHandler');
const UpdateColorConfigHandler = require('../../core/services/features/colorConfig/commands/updateColorConfig/updateColorConfigHandler');
const ResetColorConfigHandler = require('../../core/services/features/colorConfig/commands/resetColorConfig/resetColorConfigHandler');

// Inicializar dependencias
const colorConfigurationRepository = new ColorConfigurationRepository();

// Inicializar handlers
const getActiveColorConfigHandler = new GetActiveColorConfigHandler(colorConfigurationRepository);
const updateColorConfigHandler = new UpdateColorConfigHandler(colorConfigurationRepository);
const resetColorConfigHandler = new ResetColorConfigHandler(colorConfigurationRepository);

// Inicializar controller
const colorConfigController = new ColorConfigController(
  getActiveColorConfigHandler,
  updateColorConfigHandler,
  resetColorConfigHandler
);

/**
 * Rutas para la configuración de colores del sistema (CQRS)
 */
module.exports = ({ authService, tokenBlacklist }) => {
  // Aplicar autenticación a todas las rutas
  router.use(authMiddleware(authService, tokenBlacklist));

  /**
   * GET /api/colors - Obtener configuración de colores activa
   * Query: GetActiveColorConfigQuery
   * Acceso: Todos los usuarios autenticados
   */
  router.get(
    '/',
    (req, res) => colorConfigController.getActiveColorConfig(req, res)
  );

  /**
   * PUT /api/colors - Actualizar configuración de colores
   * Command: UpdateColorConfigCommand
   * Acceso: Solo administradores con permiso de gestión de sistema
   */
  router.put(
    '/',
    requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM),
    (req, res) => colorConfigController.updateColorConfig(req, res)
  );

  /**
   * POST /api/colors/reset - Restablecer colores a valores por defecto
   * Command: ResetColorConfigCommand
   * Acceso: Solo administradores con permiso de gestión de sistema
   */
  router.post(
    '/reset',
    requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM),
    (req, res) => colorConfigController.resetColorConfig(req, res)
  );

  return router;
};
