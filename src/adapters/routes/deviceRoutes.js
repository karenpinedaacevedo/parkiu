const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middlewares/auth/authMiddleware');
const requirePermission = require('../middlewares/auth/requirePermission');
const {
  authenticateDevice,
  requireDevicePermission,
  logDeviceActivity
} = require('../middlewares/deviceAuth');
const { PERMISSIONS } = require('../../config/permissions');

// CQRS Imports
const DeviceController = require('../controllers/deviceController');
const DeviceCommandController = require('../controllers/deviceCommandController');
const DeviceService = require('../../core/services/deviceService');
const DeviceCommandHandler = require('../../core/services/features/device/commands/deviceCommandHandler');
const DeviceQueryHandler = require('../../core/services/features/device/queries/deviceQueryHandler');

/**
 * Rutas para gestión de dispositivos IoT (CQRS)
 * Incluye endpoints tanto para administradores como para los dispositivos mismos
 */
module.exports = ({ authService, tokenBlacklist, io }) => {
  const authenticate = authMiddleware(authService, tokenBlacklist);

  // Inicializar DeviceService (contiene la lógica de negocio)
  const deviceService = new DeviceService(io);

  // Inicializar Handlers CQRS
  const deviceCommandHandler = new DeviceCommandHandler(deviceService);
  const deviceQueryHandler = new DeviceQueryHandler(deviceService);

  // Inicializar Controllers
  const deviceController = new DeviceController(deviceCommandHandler, deviceQueryHandler, io);
  const deviceCommandController = new DeviceCommandController();

  // ============================================
  // RUTAS PÚBLICAS (solo para dispositivos con token)
  // ============================================

  /**
   * GET /api/device/me - El dispositivo obtiene su propia información
   * Query: getMyInfo (autenticado como dispositivo)
   */
  router.get(
    '/me',
    authenticateDevice,
    logDeviceActivity,
    (req, res, next) => deviceController.getMyInfo(req, res, next)
  );

  /**
   * GET /api/device/me/configuration - El dispositivo obtiene su configuración
   * Query: getMyConfiguration
   */
  router.get(
    '/me/configuration',
    authenticateDevice,
    requireDevicePermission('read_config'),
    logDeviceActivity,
    (req, res, next) => deviceController.getMyConfiguration(req, res, next)
  );

  /**
   * POST /api/device/heartbeat - El dispositivo envía su heartbeat
   * Command: recordHeartbeat (autenticado como dispositivo)
   */
  router.post(
    '/me/heartbeat',
    authenticateDevice,
    requireDevicePermission('heartbeat'),
    logDeviceActivity,
    (req, res, next) => deviceController.myHeartbeat(req, res, next)
  );

  /**
   * POST /api/device/detections - El dispositivo envía resultados de detección
   * Command: processDetectionResults (autenticado como dispositivo)
   */
  router.post(
    '/me/detections',
    authenticateDevice,
    requireDevicePermission('write_detections'),
    logDeviceActivity,
    (req, res, next) => deviceController.myDetectionResults(req, res, next)
  );

  // ============================================
  // RUTAS ADMINISTRATIVAS (requieren autenticación de usuario)
  // ============================================

  /**
   * POST /api/devices/register - Registrar nuevo dispositivo
   * Command: registerDevice
   */
  router.post(
    '/register',
    authenticate,
    requirePermission(PERMISSIONS.CAN_MANAGE_DEVICES),
    (req, res, next) => deviceController.registerDevice(req, res, next)
  );

  /**
   * GET /api/devices - Obtener todos los dispositivos (con filtros y paginación)
   * Query: getAllDevices / getDevicesWithPagination
   */
  router.get(
    '/',
    authenticate,
    requirePermission(PERMISSIONS.CAN_VIEW_DEVICES),
    (req, res, next) => deviceController.getAllDevices(req, res, next)
  );

  /**
   * GET /api/devices/search - Buscar dispositivos
   * Query: searchDevices
   */
  router.get(
    '/search',
    authenticate,
    requirePermission(PERMISSIONS.CAN_VIEW_DEVICES),
    (req, res, next) => deviceController.searchDevices(req, res, next)
  );

  /**
   * GET /api/devices/stats/overview - Obtener estadísticas de dispositivos
   * Query: getStatistics
   */
  router.get(
    '/stats/overview',
    authenticate,
    requirePermission(PERMISSIONS.CAN_VIEW_DEVICES),
    (req, res, next) => deviceController.getStatistics(req, res, next)
  );

  /**
   * GET /api/devices/coverage/cells - Obtener cobertura de celdas
   * Query: getCellsCoverage
   */
  router.get(
    '/coverage/cells',
    authenticate,
    requirePermission(PERMISSIONS.CAN_VIEW_DEVICES),
    (req, res, next) => deviceController.getCellsCoverage(req, res, next)
  );

  /**
   * GET /api/devices/transit/status - Obtener estado de tránsito
   * Query: getTransitStatus
   */
  router.get(
    '/transit/status',
    authenticate,
    requirePermission(PERMISSIONS.CAN_VIEW_DEVICES),
    (req, res, next) => deviceController.getTransitStatus(req, res, next)
  );

  /**
   * GET /api/devices/:id - Obtener dispositivo por ID
   * Query: getDeviceById
   */
  router.get(
    '/:id',
    authenticate,
    requirePermission(PERMISSIONS.CAN_VIEW_DEVICES),
    (req, res, next) => deviceController.getDeviceById(req, res, next)
  );

  /**
   * GET /api/devices/:id/configuration - Obtener configuración de dispositivo
   * Query: getDeviceConfiguration
   */
  router.get(
    '/:id/configuration',
    authenticate,
    requirePermission(PERMISSIONS.CAN_VIEW_DEVICES),
    (req, res, next) => deviceController.getDeviceConfiguration(req, res, next)
  );

  /**
   * GET /api/devices/:id/health - Obtener salud de dispositivo
   * Query: getDeviceHealth
   */
  router.get(
    '/:id/health',
    authenticate,
    requirePermission(PERMISSIONS.CAN_VIEW_DEVICES),
    (req, res, next) => deviceController.getDeviceHealth(req, res, next)
  );

  /**
   * GET /api/devices/:id/coverage - Obtener cobertura de detección
   * Query: getDeviceDetectionCoverage
   */
  router.get(
    '/:id/coverage',
    authenticate,
    requirePermission(PERMISSIONS.CAN_VIEW_DEVICES),
    (req, res, next) => deviceController.getDeviceDetectionCoverage(req, res, next)
  );

  /**
   * GET /api/devices/:id/test-camera - Testear conexión de cámara
   * Query: testCameraConnection
   */
  router.get(
    '/:id/test-camera',
    authenticate,
    requirePermission(PERMISSIONS.CAN_MANAGE_DEVICES),
    (req, res, next) => deviceController.testCameraConnection(req, res, next)
  );

  /**
   * PUT /api/devices/:id - Actualizar dispositivo
   * Command: updateDevice
   */
  router.put(
    '/:id',
    authenticate,
    requirePermission(PERMISSIONS.CAN_MANAGE_DEVICES),
    (req, res, next) => deviceController.updateDevice(req, res, next)
  );

  /**
   * PUT /api/devices/:id/configuration - Actualizar configuración
   * Command: updateConfiguration
   */
  router.put(
    '/:id/configuration',
    authenticate,
    requirePermission(PERMISSIONS.CAN_MANAGE_DEVICES),
    (req, res, next) => deviceController.updateDeviceConfiguration(req, res, next)
  );

  /**
   * PUT /api/devices/:id/status - Actualizar estado
   * Command: updateStatus
   */
  router.put(
    '/:id/status',
    authenticate,
    requirePermission(PERMISSIONS.CAN_MANAGE_DEVICES),
    (req, res, next) => deviceController.updateDeviceStatus(req, res, next)
  );

  /**
   * PUT /api/devices/:id/activate - Activar dispositivo
   * Command: activateDevice
   */
  router.put(
    '/:id/activate',
    authenticate,
    requirePermission(PERMISSIONS.CAN_MANAGE_DEVICES),
    (req, res, next) => deviceController.activateDevice(req, res, next)
  );

  /**
   * PUT /api/devices/:id/deactivate - Desactivar dispositivo
   * Command: deactivateDevice
   */
  router.put(
    '/:id/deactivate',
    authenticate,
    requirePermission(PERMISSIONS.CAN_MANAGE_DEVICES),
    (req, res, next) => deviceController.deactivateDevice(req, res, next)
  );

  /**
   * POST /api/devices/:id/assign-cells - Asignar celdas
   * Command: assignCells
   */
  router.post(
    '/:id/assign-cells',
    authenticate,
    requirePermission(PERMISSIONS.CAN_MANAGE_DEVICES),
    (req, res, next) => deviceController.assignCells(req, res, next)
  );

  /**
   * POST /api/devices/:id/heartbeat - Registrar heartbeat
   * Command: recordHeartbeat
   */
  router.post(
    '/:id/heartbeat',
    authenticate,
    requirePermission(PERMISSIONS.CAN_MANAGE_DEVICES),
    (req, res, next) => deviceController.recordHeartbeat(req, res, next)
  );

  /**
   * POST /api/devices/:id/detections - Procesar detecciones
   * Command: processDetectionResults
   */
  router.post(
    '/:id/detections',
    authenticate,
    requirePermission(PERMISSIONS.CAN_MANAGE_DEVICES),
    (req, res, next) => deviceController.processDetectionResults(req, res, next)
  );

  /**
   * POST /api/devices/:id/error - Reportar error
   * Command: reportError
   */
  router.post(
    '/:id/error',
    authenticate,
    requirePermission(PERMISSIONS.CAN_MANAGE_DEVICES),
    (req, res, next) => deviceController.reportError(req, res, next)
  );

  /**
   * POST /api/devices/:id/regenerate-token - Regenerar token
   * Command: regenerateToken
   */
  router.post(
    '/:id/regenerate-token',
    authenticate,
    requirePermission(PERMISSIONS.CAN_MANAGE_DEVICES),
    (req, res, next) => deviceController.regenerateToken(req, res, next)
  );

  /**
   * DELETE /api/devices/:id - Eliminar dispositivo
   * Command: deleteDevice
   */
  router.delete(
    '/:id',
    authenticate,
    requirePermission(PERMISSIONS.CAN_MANAGE_DEVICES),
    (req, res, next) => deviceController.deleteDevice(req, res, next)
  );

  // ============================================
  // RUTAS DE COMANDOS (CQRS legacy - mantener por compatibilidad)
  // ============================================

  /**
   * POST /api/devices/commands/bulk-status - Actualización masiva de estado
   */
  router.post(
    '/commands/bulk-status',
    authenticate,
    requirePermission(PERMISSIONS.CAN_MANAGE_DEVICES),
    (req, res, next) => deviceCommandController.bulkStatusUpdate(req, res, next)
  );

  return router;
};
