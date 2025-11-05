const express = require('express');
const { authMiddleware } = require('../middlewares/auth/authMiddleware');
const requirePermission = require('../middlewares/auth/requirePermission');
const { PERMISSIONS } = require('../../config/permissions');

// CQRS Imports
const RoleController = require('../controllers/roleController');
const RoleQueryHandler = require('../../core/services/features/role/queries/roleQueryHandler');
const RoleCommandHandler = require('../../core/services/features/role/commands/roleCommandHandler');
const auditService = require('../../core/services/auditService');
const permissionCacheService = require('../../core/services/permissionCacheService');

module.exports = ({ authService, tokenBlacklist }) => {
  const router = express.Router();
  
  // Middleware de autenticación para todas las rutas
  router.use(authMiddleware(authService, tokenBlacklist));

  // Inicializar Handlers CQRS
  const roleQueryHandler = new RoleQueryHandler();
  const roleCommandHandler = new RoleCommandHandler(
    auditService,
    permissionCacheService
  );

  // Inicializar Controller
  const roleController = new RoleController(
    roleQueryHandler,
    roleCommandHandler
  );

  // === RUTAS DE ROLES (CQRS) ===
  
  /**
   * GET /api/admin/roles/stats - Obtener estadísticas de roles
   * Query: getRolesStats
   */
  router.get(
    '/stats',
    requirePermission(PERMISSIONS.CAN_VIEW_USERS),
    (req, res) => roleController.getRolesStats(req, res)
  );

  /**
   * PUT /api/admin/roles/:id/permissions - Actualizar permisos de un rol
   * Command: updateRolePermissions
   */
  router.put(
    '/:id/permissions',
    requirePermission(PERMISSIONS.CAN_CHANGE_USER_PERMISSIONS),
    (req, res) => roleController.updateRolePermissions(req, res)
  );

  /**
   * PATCH /api/admin/roles/:id/toggle - Activar/Desactivar rol
   * Command: toggleRole
   */
  router.patch(
    '/:id/toggle',
    requirePermission(PERMISSIONS.CAN_CHANGE_USER_PERMISSIONS),
    (req, res) => roleController.toggleRole(req, res)
  );

  /**
   * GET /api/admin/roles/:id - Obtener rol por ID
   * Query: getRoleById
   */
  router.get(
    '/:id',
    requirePermission(PERMISSIONS.CAN_VIEW_USERS),
    (req, res) => roleController.getRoleById(req, res)
  );

  /**
   * GET /api/admin/roles - Obtener todos los roles
   * Query: getAllRoles
   */
  router.get(
    '/',
    requirePermission(PERMISSIONS.CAN_VIEW_USERS),
    (req, res) => roleController.getAllRoles(req, res)
  );

  /**
   * POST /api/admin/roles - Crear nuevo rol
   * Command: createRole
   */
  router.post(
    '/',
    requirePermission(PERMISSIONS.CAN_CHANGE_USER_PERMISSIONS),
    (req, res) => roleController.createRole(req, res)
  );

  /**
   * PUT /api/admin/roles/:id - Actualizar rol
   * Command: updateRole
   */
  router.put(
    '/:id',
    requirePermission(PERMISSIONS.CAN_CHANGE_USER_PERMISSIONS),
    (req, res) => roleController.updateRole(req, res)
  );

  /**
   * DELETE /api/admin/roles/:id - Eliminar rol
   * Command: deleteRole
   */
  router.delete(
    '/:id',
    requirePermission(PERMISSIONS.CAN_CHANGE_USER_PERMISSIONS),
    (req, res) => roleController.deleteRole(req, res)
  );

  return router;
};
