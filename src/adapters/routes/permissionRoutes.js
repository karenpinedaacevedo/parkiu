const express = require('express');
const permissionCacheService = require('../../core/services/permissionCacheService');
const { authMiddleware } = require('../middlewares/auth/authMiddleware');
const requirePermission = require('../middlewares/auth/requirePermission');
const { PERMISSIONS } = require('../../config/permissions');

// CQRS Imports
const PermissionController = require('../controllers/permissionController');
const PermissionQueryHandler = require('../../core/services/features/permission/queries/permissionQueryHandler');
const PermissionCommandHandler = require('../../core/services/features/permission/commands/permissionCommandHandler');
const auditService = require('../../core/services/auditService');

module.exports = ({ authService, tokenBlacklist }) => {
  const router = express.Router();
  
  // Middleware de autenticación para todas las rutas
  router.use(authMiddleware(authService, tokenBlacklist));

  // Inicializar Handlers CQRS
  const permissionQueryHandler = new PermissionQueryHandler();
  const permissionCommandHandler = new PermissionCommandHandler(
    auditService,
    permissionCacheService
  );

  // Inicializar Controller
  const permissionController = new PermissionController(
    permissionQueryHandler,
    permissionCommandHandler
  );

  // === RUTAS DE CACHE ===
  
  /**
   * GET /api/admin/permissions/cache/stats - Estadísticas del cache
   */
  router.get(
    '/cache/stats',
    requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM),
    (req, res) => {
      const stats = permissionCacheService.getStats();
      res.json({ success: true, data: stats });
    }
  );

  /**
   * POST /api/admin/permissions/cache/invalidate - Invalidar cache
   */
  router.post(
    '/cache/invalidate',
    requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM),
    (req, res) => {
      permissionCacheService.invalidateAll();
      res.json({ success: true, message: 'Cache invalidado exitosamente' });
    }
  );

  /**
   * POST /api/admin/permissions/cache/warmup - Calentar cache
   */
  router.post(
    '/cache/warmup',
    requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM),
    async (req, res) => {
      await permissionCacheService.warmUp();
      res.json({ success: true, message: 'Cache calentado exitosamente' });
    }
  );

  // === RUTAS DE PERMISOS (CQRS) ===

  /**
   * GET /api/admin/permissions/system/status - Estado del sistema
   * Query: getSystemStatus
   */
  router.get(
    '/system/status',
    requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM),
    (req, res) => permissionController.getSystemStatus(req, res)
  );
  
  /**
   * GET /api/admin/permissions/categories - Obtener categorías
   * Query: getCategories
   */
  router.get(
    '/categories',
    requirePermission(PERMISSIONS.CAN_VIEW_USERS),
    (req, res) => permissionController.getCategories(req, res)
  );

  /**
   * POST /api/admin/permissions/validate - Validar códigos de permisos
   * Query: validatePermissions
   */
  router.post(
    '/validate',
    requirePermission(PERMISSIONS.CAN_VIEW_USERS),
    (req, res) => permissionController.validatePermissions(req, res)
  );

  /**
   * GET /api/admin/permissions/category/:category - Permisos por categoría
   * Query: getPermissionsByCategory
   */
  router.get(
    '/category/:category',
    requirePermission(PERMISSIONS.CAN_VIEW_USERS),
    (req, res) => permissionController.getPermissionsByCategory(req, res)
  );

  /**
   * GET /api/admin/permissions/:id - Obtener permiso por ID
   * Query: getPermissionById
   */
  router.get(
    '/:id',
    requirePermission(PERMISSIONS.CAN_VIEW_USERS),
    (req, res) => permissionController.getPermissionById(req, res)
  );

  /**
   * GET /api/admin/permissions - Obtener todos los permisos
   * Query: getAllPermissions
   */
  router.get(
    '/',
    requirePermission(PERMISSIONS.CAN_VIEW_USERS),
    (req, res) => permissionController.getAllPermissions(req, res)
  );

  // === ENDPOINTS DE ESCRITURA ===
  // Los siguientes endpoints están disponibles pero requieren PERMISSIONS.CAN_MANAGE_SYSTEM
  // Se recomienda gestionar permisos via migración para mayor control
  
  /**
   * POST /api/admin/permissions - Crear permiso
   * Command: createPermission
   */
  router.post(
    '/',
    requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM),
    (req, res) => permissionController.createPermission(req, res)
  );

  /**
   * PUT /api/admin/permissions/:id - Actualizar permiso
   * Command: updatePermission
   */
  router.put(
    '/:id',
    requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM),
    (req, res) => permissionController.updatePermission(req, res)
  );

  /**
   * DELETE /api/admin/permissions/:id - Eliminar permiso
   * Command: deletePermission
   */
  router.delete(
    '/:id',
    requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM),
    (req, res) => permissionController.deletePermission(req, res)
  );

  /**
   * PATCH /api/admin/permissions/:id/toggle - Activar/Desactivar permiso
   * Command: togglePermission
   */
  router.patch(
    '/:id/toggle',
    requirePermission(PERMISSIONS.CAN_MANAGE_SYSTEM),
    (req, res) => permissionController.togglePermission(req, res)
  );

  return router;
};
