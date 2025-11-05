const AuditLogRepository = require('../../infrastructure/repositories/auditLogRepository');
const logger = require('../utils/logger');

class AuditService {
  constructor() {
    this.repository = new AuditLogRepository();
    this.realtimeEvents = null; // Se inyectará desde index.js
  }

  /**
   * Inyectar realtimeEvents desde el servidor principal
   */
  setRealtimeEvents(realtimeEvents) {
    this.realtimeEvents = realtimeEvents;
  }

  /**
   * Registra una acción de auditoría
   */
  async log({
    userId,
    userEmail,
    userName,
    action,
    module,
    description,
    resourceId = null,
    oldData = null,
    newData = null,
    ip = null,
    userAgent = null,
    method = null,
    endpoint = null,
    success = true,
    errorMessage = null,
    metadata = {}
  }) {
    try {
      const auditData = {
        userId,
        userEmail,
        userName,
        action,
        module,
        description,
        resourceId,
        oldData: oldData ? this._sanitizeData(oldData) : null,
        newData: newData ? this._sanitizeData(newData) : null,
        ip,
        userAgent,
        method,
        endpoint,
        success,
        errorMessage,
        metadata
      };

      const auditLog = await this.repository.create(auditData);
      
      logger.info(`📋 Auditoría registrada: ${action} en ${module} por ${userEmail || 'Sistema'}`);
      
      // Emitir evento WebSocket en tiempo real
      if (this.realtimeEvents && auditLog) {
        this.realtimeEvents.emitAuditLogCreated(auditLog);
        this.realtimeEvents.emitAuditStatsUpdated();
      }
    } catch (error) {
      // No fallar la operación principal si falla la auditoría
      logger.error('Error al registrar auditoría:', error);
    }
  }

  /**
   * Middleware para Express que registra automáticamente acciones
   */
  middleware() {
    return async (req, res, next) => {
      // Guardar método original send
      const originalSend = res.send;

      // Interceptar respuesta
      res.send = function (data) {
        res.send = originalSend;

        // Solo auditar si la operación fue exitosa (2xx)
        if (res.statusCode >= 200 && res.statusCode < 300) {
          // Extraer información de la acción
          const action = this._getActionFromMethod(req.method);
          const module = this._getModuleFromPath(req.path);

          if (action && module) {
            this.log({
              userId: req.user?._id || req.user?.id,
              userEmail: req.user?.email || req.user?.username,
              userName: req.user?.name || req.user?.username,
              action,
              module,
              description: this._generateDescription(req),
              resourceId: req.params?.id || req.body?.id,
              oldData: req.originalBody, // Se debe guardar en middleware anterior
              newData: req.method !== 'GET' ? req.body : null,
              ip: req.ip || req.connection.remoteAddress,
              userAgent: req.get('user-agent'),
              method: req.method,
              endpoint: req.path,
              success: true
            }).catch(err => {
              logger.error('Error en middleware de auditoría:', err);
            });
          }
        }

        return res.send(data);
      }.bind(this);

      next();
    };
  }

  /**
   * Mapea método HTTP a acción de auditoría
   */
  _getActionFromMethod(method) {
    const map = {
      'POST': 'CREATE',
      'PUT': 'UPDATE',
      'PATCH': 'UPDATE',
      'DELETE': 'DELETE',
      'GET': null // No auditar GETs por defecto
    };
    return map[method] || null;
  }

  /**
   * Mapea ruta a módulo
   */
  _getModuleFromPath(path) {
    if (path.includes('/users')) return 'USERS';
    if (path.includes('/reservations')) return 'RESERVATIONS';
    if (path.includes('/parking-cells')) return 'PARKING_CELLS';
    if (path.includes('/layout')) return 'PARKING_LAYOUT';
    if (path.includes('/system-alerts')) return 'SYSTEM_ALERTS';
    if (path.includes('/colors')) return 'COLOR_CONFIG';
    if (path.includes('/login') || path.includes('/logout')) return 'AUTH';
    if (path.includes('/reports')) return 'REPORTS';
    if (path.includes('/dashboard')) return 'DASHBOARD';
    return 'SYSTEM';
  }

  /**
   * Genera descripción automática
   */
  _generateDescription(req) {
    const action = this._getActionFromMethod(req.method);
    const module = this._getModuleFromPath(req.path);
    
    const descriptions = {
      'CREATE_USERS': 'Usuario creado',
      'UPDATE_USERS': 'Usuario actualizado',
      'DELETE_USERS': 'Usuario eliminado',
      'CREATE_RESERVATIONS': 'Reserva creada',
      'UPDATE_RESERVATIONS': 'Reserva actualizada',
      'DELETE_RESERVATIONS': 'Reserva cancelada',
      'CREATE_PARKING_CELLS': 'Celda de estacionamiento creada',
      'UPDATE_PARKING_CELLS': 'Celda de estacionamiento actualizada',
      'DELETE_PARKING_CELLS': 'Celda de estacionamiento eliminada',
      'UPDATE_PARKING_LAYOUT': 'Distribución del parqueadero actualizada',
      'CREATE_SYSTEM_ALERTS': 'Alerta del sistema creada',
      'UPDATE_COLOR_CONFIG': 'Configuración de colores actualizada'
    };

    return descriptions[`${action}_${module}`] || `${action} en ${module}`;
  }

  /**
   * Sanitiza datos sensibles antes de guardarlos
   */
  _sanitizeData(data) {
    if (!data) return null;

    const sanitized = { ...data };
    
    // Eliminar campos sensibles
    const sensitiveFields = ['password', 'token', 'refreshToken', 'secret'];
    sensitiveFields.forEach(field => {
      if (sanitized[field]) {
        sanitized[field] = '***REDACTED***';
      }
    });

    return sanitized;
  }
}

// Exportar instancia singleton
const auditService = new AuditService();
module.exports = auditService;


