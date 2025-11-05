/**
 * Sistema centralizado de mensajes de error amigables
 * 
 * Convierte errores técnicos en mensajes comprensibles para usuarios finales
 */

const ERROR_MESSAGES = {
  // === AUTENTICACIÓN ===
  AUTH: {
    INVALID_CREDENTIALS: 'Usuario o contraseña incorrectos',
    SESSION_EXPIRED: 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente',
    UNAUTHORIZED: 'No tienes permisos para realizar esta acción',
    TOKEN_INVALID: 'Tu sesión es inválida. Por favor, inicia sesión nuevamente',
    TOKEN_MISSING: 'Por favor, inicia sesión para continuar',
    LOGIN_FAILED: 'Error al iniciar sesión. Por favor, verifica tus credenciales'
  },

  // === USUARIOS ===
  USER: {
    NOT_FOUND: 'No se encontró el usuario',
    USERNAME_EXISTS: 'Este nombre de usuario ya está en uso',
    EMAIL_EXISTS: 'Este correo electrónico ya está registrado',
    INVALID_EMAIL: 'El formato del correo electrónico no es válido',
    PASSWORD_WEAK: 'La contraseña debe tener al menos 8 caracteres',
    PASSWORD_MISMATCH: 'Las contraseñas no coinciden',
    CREATION_FAILED: 'No se pudo crear el usuario. Por favor, inténtalo de nuevo',
    UPDATE_FAILED: 'No se pudo actualizar el usuario',
    DELETE_FAILED: 'No se pudo eliminar el usuario',
    CANNOT_DELETE_SELF: 'No puedes eliminar tu propio usuario',
    CANNOT_DEACTIVATE_SELF: 'No puedes desactivar tu propio usuario',
    INVALID_ROLE: 'El rol seleccionado no es válido',
    INVALID_PERMISSIONS: 'Los permisos seleccionados no son válidos',
    USERNAME_REQUIRED: 'El nombre de usuario es requerido',
    EMAIL_REQUIRED: 'El correo electrónico es requerido',
    NAME_REQUIRED: 'El nombre es requerido',
    PASSWORD_REQUIRED: 'La contraseña es requerida',
    CURRENT_PASSWORD_INCORRECT: 'La contraseña actual es incorrecta',
    PASSWORD_CHANGE_FAILED: 'No se pudo cambiar la contraseña'
  },

  // === RESERVAS ===
  RESERVATION: {
    NOT_FOUND: 'No se encontró la reserva',
    CELL_NOT_AVAILABLE: 'Esta celda no está disponible',
    INVALID_DATE_RANGE: 'El rango de fechas no es válido',
    OVERLAPPING: 'Ya existe una reserva en este horario',
    PAST_DATE: 'No se pueden crear reservas en fechas pasadas',
    CREATION_FAILED: 'No se pudo crear la reserva',
    UPDATE_FAILED: 'No se pudo actualizar la reserva',
    DELETE_FAILED: 'No se pudo eliminar la reserva',
    CANCEL_FAILED: 'No se pudo cancelar la reserva',
    COMPLETE_FAILED: 'No se pudo completar la reserva',
    ALREADY_CANCELLED: 'Esta reserva ya está cancelada',
    ALREADY_COMPLETED: 'Esta reserva ya está completada',
    CANNOT_MODIFY_PAST: 'No se pueden modificar reservas pasadas',
    CANNOT_CANCEL_ACTIVE: 'No se puede cancelar una reserva en curso',
    USER_REQUIRED: 'Debe especificar un usuario',
    CELL_REQUIRED: 'Debe seleccionar una celda',
    START_TIME_REQUIRED: 'Debe especificar una hora de inicio',
    END_TIME_REQUIRED: 'Debe especificar una hora de fin',
    INVALID_DURATION: 'La duración de la reserva no es válida',
    MAX_DURATION_EXCEEDED: 'La reserva excede la duración máxima permitida'
  },

  // === CELDAS ===
  CELL: {
    NOT_FOUND: 'No se encontró la celda',
    ALREADY_EXISTS: 'Esta celda ya existe',
    INVALID_STATE: 'El estado de la celda no es válido',
    CREATION_FAILED: 'No se pudo crear la celda',
    UPDATE_FAILED: 'No se pudo actualizar la celda',
    DELETE_FAILED: 'No se pudo eliminar la celda',
    CANNOT_DELETE_RESERVED: 'No se puede eliminar una celda reservada',
    CANNOT_DELETE_OCCUPIED: 'No se puede eliminar una celda ocupada',
    NUMBER_REQUIRED: 'El número de celda es requerido',
    NUMBER_EXISTS: 'Ya existe una celda con este número',
    INVALID_NUMBER: 'El número de celda no es válido',
    POSITION_REQUIRED: 'La posición de la celda es requerida',
    BULK_UPDATE_FAILED: 'No se pudo actualizar las celdas seleccionadas'
  },

  // === DISPOSITIVOS ===
  DEVICE: {
    NOT_FOUND: 'No se encontró el dispositivo',
    ALREADY_EXISTS: 'Ya existe un dispositivo con este identificador',
    CREATION_FAILED: 'No se pudo registrar el dispositivo',
    UPDATE_FAILED: 'No se pudo actualizar el dispositivo',
    DELETE_FAILED: 'No se pudo eliminar el dispositivo',
    NAME_REQUIRED: 'El nombre del dispositivo es requerido',
    TYPE_REQUIRED: 'El tipo de dispositivo es requerido',
    INVALID_TYPE: 'El tipo de dispositivo no es válido',
    NOT_CONNECTED: 'El dispositivo no está conectado',
    CONNECTION_FAILED: 'No se pudo conectar con el dispositivo',
    COMMAND_FAILED: 'No se pudo enviar el comando al dispositivo',
    NO_CELLS_ASSIGNED: 'El dispositivo debe tener al menos una celda asignada',
    CAMERA_NOT_CONFIGURED: 'Debes configurar la cámara antes de continuar',
    ZONES_MISMATCH: 'El número de zonas debe coincidir con el número de celdas asignadas',
    INVALID_CAMERA_CONFIG: 'La configuración de la cámara no es válida',
    INVALID_DETECTION_CONFIG: 'La configuración de detección no es válida',
    SNAPSHOT_FAILED: 'No se pudo capturar la imagen',
    STREAM_FAILED: 'No se pudo iniciar la transmisión',
    TOKEN_REGENERATION_FAILED: 'No se pudo regenerar el token'
  },

  // === CONFIGURACIÓN ===
  CONFIG: {
    LAYOUT_NOT_FOUND: 'No se encontró la distribución del parqueadero',
    LAYOUT_CREATION_FAILED: 'No se pudo crear la distribución',
    LAYOUT_UPDATE_FAILED: 'No se pudo actualizar la distribución',
    LAYOUT_DELETE_FAILED: 'No se pudo eliminar la distribución',
    INVALID_LAYOUT: 'La distribución del parqueadero no es válida',
    COLORS_UPDATE_FAILED: 'No se pudo actualizar los colores',
    COLORS_RESET_FAILED: 'No se pudo restaurar los colores por defecto',
    RULE_NOT_FOUND: 'No se encontró la regla de recomendación',
    RULE_CREATION_FAILED: 'No se pudo crear la regla',
    RULE_UPDATE_FAILED: 'No se pudo actualizar la regla',
    RULE_DELETE_FAILED: 'No se pudo eliminar la regla',
    ALERT_NOT_FOUND: 'No se encontró la alerta',
    ALERT_CREATION_FAILED: 'No se pudo crear la alerta',
    ALERT_UPDATE_FAILED: 'No se pudo actualizar la alerta',
    ALERT_DELETE_FAILED: 'No se pudo eliminar la alerta'
  },

  // === REPORTES ===
  REPORT: {
    GENERATION_FAILED: 'No se pudo generar el reporte',
    EXPORT_FAILED: 'No se pudo exportar el reporte',
    INVALID_DATE_RANGE: 'El rango de fechas del reporte no es válido',
    NO_DATA: 'No hay datos disponibles para este reporte',
    INVALID_FORMAT: 'El formato de exportación no es válido'
  },

  // === AUDITORÍA ===
  AUDIT: {
    FETCH_FAILED: 'No se pudo obtener el registro de auditoría',
    EXPORT_FAILED: 'No se pudo exportar el registro de auditoría',
    INVALID_FILTERS: 'Los filtros aplicados no son válidos'
  },

  // === GENERAL ===
  GENERAL: {
    INTERNAL_ERROR: 'Ocurrió un error inesperado. Por favor, inténtalo de nuevo',
    VALIDATION_ERROR: 'Por favor, verifica los datos ingresados',
    DATABASE_ERROR: 'No se pudo conectar con el servidor. Por favor, inténtalo más tarde',
    NETWORK_ERROR: 'Error de conexión. Verifica tu conexión a internet',
    PERMISSION_DENIED: 'No tienes permisos suficientes para realizar esta acción',
    RESOURCE_NOT_FOUND: 'El recurso solicitado no existe',
    OPERATION_FAILED: 'No se pudo completar la operación',
    INVALID_REQUEST: 'La solicitud no es válida',
    REQUIRED_FIELD: 'Este campo es requerido',
    INVALID_FORMAT: 'El formato ingresado no es válido',
    FILE_TOO_LARGE: 'El archivo es demasiado grande',
    FILE_TYPE_NOT_ALLOWED: 'El tipo de archivo no está permitido'
  }
};

/**
 * Códigos de error únicos para depuración técnica
 */
const ERROR_CODES = {
  // Autenticación (1000-1999)
  AUTH_INVALID_CREDENTIALS: 'ERR_AUTH_001',
  AUTH_SESSION_EXPIRED: 'ERR_AUTH_002',
  AUTH_UNAUTHORIZED: 'ERR_AUTH_003',
  AUTH_TOKEN_INVALID: 'ERR_AUTH_004',
  AUTH_TOKEN_MISSING: 'ERR_AUTH_005',

  // Usuarios (2000-2999)
  USER_NOT_FOUND: 'ERR_USER_001',
  USER_ALREADY_EXISTS: 'ERR_USER_002',
  USER_CREATION_FAILED: 'ERR_USER_003',
  USER_UPDATE_FAILED: 'ERR_USER_004',
  USER_DELETE_FAILED: 'ERR_USER_005',

  // Reservas (3000-3999)
  RESERVATION_NOT_FOUND: 'ERR_RES_001',
  RESERVATION_OVERLAPPING: 'ERR_RES_002',
  RESERVATION_CREATION_FAILED: 'ERR_RES_003',
  RESERVATION_UPDATE_FAILED: 'ERR_RES_004',
  RESERVATION_DELETE_FAILED: 'ERR_RES_005',

  // Celdas (4000-4999)
  CELL_NOT_FOUND: 'ERR_CELL_001',
  CELL_ALREADY_EXISTS: 'ERR_CELL_002',
  CELL_CREATION_FAILED: 'ERR_CELL_003',
  CELL_UPDATE_FAILED: 'ERR_CELL_004',
  CELL_DELETE_FAILED: 'ERR_CELL_005',

  // Dispositivos (5000-5999)
  DEVICE_NOT_FOUND: 'ERR_DEV_001',
  DEVICE_ALREADY_EXISTS: 'ERR_DEV_002',
  DEVICE_CREATION_FAILED: 'ERR_DEV_003',
  DEVICE_UPDATE_FAILED: 'ERR_DEV_004',
  DEVICE_DELETE_FAILED: 'ERR_DEV_005',
  DEVICE_NOT_CONNECTED: 'ERR_DEV_006',

  // General (9000-9999)
  INTERNAL_ERROR: 'ERR_GEN_001',
  VALIDATION_ERROR: 'ERR_GEN_002',
  DATABASE_ERROR: 'ERR_GEN_003',
  PERMISSION_DENIED: 'ERR_GEN_004'
};

/**
 * Obtener mensaje de error amigable
 * @param {string} category - Categoría del error (USER, RESERVATION, etc.)
 * @param {string} type - Tipo específico de error
 * @returns {string} Mensaje amigable
 */
const getUserFriendlyError = (category, type) => {
  if (ERROR_MESSAGES[category] && ERROR_MESSAGES[category][type]) {
    return ERROR_MESSAGES[category][type];
  }
  return ERROR_MESSAGES.GENERAL.INTERNAL_ERROR;
};

/**
 * Crear objeto de error con mensaje amigable y código técnico
 * @param {string} category - Categoría del error
 * @param {string} type - Tipo específico de error
 * @param {string} technicalMessage - Mensaje técnico para logs
 * @param {string} errorCode - Código único de error
 * @returns {Object} Objeto de error formateado
 */
const createError = (category, type, technicalMessage = '', errorCode = '') => {
  return {
    success: false,
    message: getUserFriendlyError(category, type),
    error: {
      code: errorCode || ERROR_CODES.INTERNAL_ERROR,
      technical: technicalMessage,
      timestamp: new Date().toISOString()
    }
  };
};

/**
 * Wrapper para errores de validación con múltiples campos
 * @param {Object} validationErrors - Objeto con errores por campo
 * @returns {Object} Respuesta formateada
 */
const createValidationError = (validationErrors) => {
  return {
    success: false,
    message: ERROR_MESSAGES.GENERAL.VALIDATION_ERROR,
    error: {
      code: ERROR_CODES.VALIDATION_ERROR,
      fields: validationErrors,
      timestamp: new Date().toISOString()
    }
  };
};

module.exports = {
  ERROR_MESSAGES,
  ERROR_CODES,
  getUserFriendlyError,
  createError,
  createValidationError
};





