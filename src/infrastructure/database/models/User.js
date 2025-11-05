const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 50,
    index: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email inválido'],
    index: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  name: {
    type: String,
    trim: true,
    maxlength: 100
  },
  lastName: {
    type: String,
    trim: true,
    maxlength: 100
  },
  role: {
    type: String,
    required: true,
    trim: true,
    uppercase: true,
    index: true
  },
  // NUEVO: Rol dinámico desde la tabla de roles
  roleCode: {
    type: String,
    index: true,
    default: null
  },
  permissions: [{
    type: String,
    enum: [
      // Usuarios
      'CAN_VIEW_USERS', 'CAN_VIEW_USER_DETAILS', 'CAN_CREATE_USERS', 'CAN_UPDATE_USERS', 'CAN_DELETE_USERS',
      'CAN_ACTIVATE_DEACTIVATE_USERS', 'CAN_CHANGE_USER_PERMISSIONS', 'CAN_RESET_USER_PASSWORD',
      'CAN_VIEW_USER_ACTIVITY', 'CAN_EXPORT_USERS',
      // Celdas
      'CAN_VIEW_PARKING_CELLS', 'CAN_CREATE_PARKING_CELLS', 'CAN_UPDATE_PARKING_CELLS', 'CAN_DELETE_PARKING_CELLS',
      'CAN_ENABLE_DISABLE_CELLS', 'CAN_BULK_UPDATE_PARKING_CELLS', 'CAN_VIEW_CELL_HISTORY',
      'CAN_EXPORT_CELLS', 'CAN_MANAGE_CELLS',
      // Reservas
      'CAN_VIEW_OWN_RESERVATIONS', 'CAN_VIEW_RESERVATIONS', 'CAN_VIEW_ALL_RESERVATIONS',
      'CAN_CREATE_RESERVATION', 'CAN_UPDATE_RESERVATION', 'CAN_DELETE_RESERVATION',
      'CAN_CANCEL_RESERVATION', 'CAN_COMPLETE_RESERVATION', 'CAN_APPROVE_RESERVATIONS',
      'CAN_REJECT_RESERVATIONS', 'CAN_VIEW_RESERVATION_HISTORY', 'CAN_EXPORT_RESERVATIONS',
      // Dashboard
      'CAN_VIEW_DASHBOARD', 'CAN_VIEW_SYSTEM_STATUS', 'CAN_VIEW_KPIS', 'CAN_VIEW_OCCUPANCY_CHART',
      'CAN_VIEW_PARKING_LAYOUT', 'CAN_VIEW_QUICK_ACCESS', 'CAN_VIEW_RECENT_ALERTS',
      // Reportes
      'CAN_VIEW_REPORTS', 'CAN_VIEW_TEMPORAL_REPORTS', 'CAN_VIEW_USER_REPORTS', 'CAN_VIEW_RESERVATION_REPORTS',
      'CAN_VIEW_ANALYTICS', 'CAN_VIEW_RECOMMENDATIONS', 'CAN_EXPORT_REPORTS', 'CAN_EXPORT_ANALYTICS',
      'CAN_CONFIGURE_REPORTS',
      // Alertas
      'CAN_VIEW_ALERTS', 'CAN_CREATE_ALERTS', 'CAN_UPDATE_ALERTS', 'CAN_DELETE_ALERTS', 'CAN_SEED_DEFAULT_ALERTS',
      // Reglas de Recomendación
      'CAN_VIEW_RECOMMENDATION_RULES', 'CAN_CREATE_RECOMMENDATION_RULES', 'CAN_UPDATE_RECOMMENDATION_RULES',
      'CAN_DELETE_RECOMMENDATION_RULES', 'CAN_ACTIVATE_DEACTIVATE_RULES', 'CAN_SEED_DEFAULT_RULES',
      // Configuración
      'CAN_MANAGE_SYSTEM', 'CAN_MANAGE_SYSTEM_CONFIG', 'CAN_VIEW_LAYOUT', 'CAN_CREATE_LAYOUT',
      'CAN_UPDATE_LAYOUT', 'CAN_DELETE_LAYOUT', 'CAN_VIEW_COLORS', 'CAN_UPDATE_COLORS', 'CAN_RESET_COLORS',
      // Auditoría
      'CAN_VIEW_OWN_AUDIT_LOG', 'CAN_VIEW_AUDIT_LOG', 'CAN_VIEW_ALL_AUDIT_LOG',
      'CAN_FILTER_AUDIT_LOG', 'CAN_EXPORT_AUDIT_LOG',
      // Dispositivos IoT
      'CAN_VIEW_DEVICES', 'CAN_CREATE_DEVICES', 'CAN_UPDATE_DEVICES', 'CAN_DELETE_DEVICES',
      'CAN_CONFIGURE_DEVICES', 'CAN_ASSIGN_CELLS_TO_DEVICES', 'CAN_VIEW_DEVICE_HEALTH',
      'CAN_REGENERATE_DEVICE_TOKEN', 'CAN_VIEW_DEVICE_DETAILS', 'CAN_MONITOR_DEVICES',
      'CAN_CONTROL_DEVICES', 'CAN_ACTIVATE_DEACTIVATE_DEVICES', 'CAN_RESET_DEVICES',
      'CAN_CONFIGURE_DEVICE_CAMERA', 'CAN_CONFIGURE_DEVICE_DETECTION', 'CAN_CONFIGURE_DEVICE_ZONES',
      'CAN_VIEW_DEVICE_STATUS', 'CAN_VIEW_DEVICE_COVERAGE', 'CAN_VIEW_DEVICE_LOGS',
      'CAN_VIEW_DEVICE_METRICS', 'CAN_VIEW_DEVICE_ALERTS', 'CAN_SEND_DEVICE_COMMANDS',
      'CAN_RESTART_DEVICE', 'CAN_CAPTURE_DEVICE_SNAPSHOT', 'CAN_VIEW_DEVICE_STREAM',
      'CAN_EXPORT_DEVICES',
      // Perfil
      'CAN_VIEW_OWN_PROFILE', 'CAN_UPDATE_OWN_PROFILE', 'CAN_CHANGE_OWN_PASSWORD'
    ]
  }],
  // Permisos personalizados adicionales (soporte futuro para permisos granulares)
  customPermissions: [{
    type: String
  }],
  // Permisos denegados explícitamente (sobreescriben permisos del rol)
  deniedPermissions: [{
    type: String
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  createdDate: {
    type: Date,
    default: Date.now
  },
  createdBy: {
    type: String,
    default: 'system'
  },
  lastModifiedDate: {
    type: Date,
    default: Date.now
  },
  lastModifiedBy: {
    type: String,
    default: 'system'
  }
}, {
  timestamps: false, // Usamos nuestros propios campos de fecha
  versionKey: false
});

// Índices para mejor rendimiento
userSchema.index({ role: 1 });
userSchema.index({ createdDate: -1 });

// Middleware para actualizar lastModifiedDate
userSchema.pre('save', function(next) {
  this.lastModifiedDate = new Date();
  next();
});

// Middleware para actualizar lastModifiedDate en updates
userSchema.pre(['updateOne', 'findOneAndUpdate'], function(next) {
  this.set({ lastModifiedDate: new Date() });
  next();
});

module.exports = mongoose.model('User', userSchema);
