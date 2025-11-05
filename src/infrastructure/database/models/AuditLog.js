const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  // Usuario que realizó la acción
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // Puede ser null para acciones del sistema
  },
  userEmail: {
    type: String,
    required: false
  },
  userName: {
    type: String,
    required: false
  },

  // Tipo de acción
  action: {
    type: String,
    required: true,
    enum: [
      // Acciones generales
      'CREATE',
      'UPDATE',
      'DELETE',
      'VIEW',
      'EXPORT',
      'ACTIVATE',
      'DEACTIVATE',
      'RESET',
      'BULK_UPDATE',
      // Autenticación
      'LOGIN',
      'LOGOUT',
      'LOGIN_FAILED',
      // Usuarios
      'USER_CREATED',
      'USER_UPDATED',
      'USER_DELETED',
      'USER_ACTIVATED',
      'USER_DEACTIVATED',
      'USER_PASSWORD_CHANGED',
      'USER_PERMISSIONS_CHANGED',
      // Reservas
      'RESERVATION_CREATED',
      'RESERVATION_UPDATED',
      'RESERVATION_CANCELLED',
      'RESERVATION_COMPLETED',
      'RESERVATION_DELETED',
      // Celdas
      'CELL_STATUS_UPDATED',
      'CELLS_BULK_UPDATED',
      // Dispositivos
      'DEVICE_CREATED',
      'DEVICE_UPDATED',
      'DEVICE_DELETED',
      'DEVICE_ACTIVATED',
      'DEVICE_DEACTIVATED',
      'DEVICE_RESET',
      'DEVICE_COMMAND_SENT',
      'DEVICE_CONFIG_UPDATED',
      // Reportes
      'REPORT_EXPORTED',
      'REPORT_CONFIG_UPDATED'
    ]
  },

  // Módulo/Entidad afectada
  module: {
    type: String,
    required: true,
    enum: [
      'USERS',
      'RESERVATIONS',
      'PARKING_CELLS',
      'PARKING_LAYOUT',
      'SYSTEM_ALERTS',
      'COLOR_CONFIG',
      'AUTH',
      'REPORTS',
      'DASHBOARD',
      'SYSTEM',
      'DEVICES'
    ]
  },

  // Descripción legible de la acción
  description: {
    type: String,
    required: true
  },

  // ID del recurso afectado (si aplica)
  resourceId: {
    type: String,
    required: false
  },

  // Datos antes del cambio (para UPDATE/DELETE)
  oldData: {
    type: mongoose.Schema.Types.Mixed,
    required: false,
    default: null
  },

  // Datos después del cambio (para CREATE/UPDATE)
  newData: {
    type: mongoose.Schema.Types.Mixed,
    required: false,
    default: null
  },

  // Información de la petición
  ip: {
    type: String,
    required: false
  },
  userAgent: {
    type: String,
    required: false
  },
  method: {
    type: String,
    required: false
  },
  endpoint: {
    type: String,
    required: false
  },

  // Resultado de la acción
  success: {
    type: Boolean,
    default: true
  },
  errorMessage: {
    type: String,
    required: false
  },

  // Metadatos adicionales
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },

  // Timestamp
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// Índices para mejorar el rendimiento de consultas
auditLogSchema.index({ userId: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });
auditLogSchema.index({ module: 1, createdAt: -1 });
auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ userEmail: 1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);


