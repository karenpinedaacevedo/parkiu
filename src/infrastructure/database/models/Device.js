const mongoose = require('mongoose');

/**
 * Schema para dispositivos IoT (cámaras, sensores, etc.)
 * Gestiona la configuración, estado y autenticación de dispositivos
 */
const DeviceSchema = new mongoose.Schema({
  // Identificación
  deviceId: {
    type: String,
    required: true,
    unique: true,
    index: true,
    trim: true
  },
  
  name: {
    type: String,
    required: true,
    trim: true
  },
  
  type: {
    type: String,
    enum: ['camera_360', 'camera_standard', 'sensor', 'gate_controller', 'other'],
    default: 'camera_360'
  },
  
  // Estado
  status: {
    type: String,
    enum: ['online', 'offline', 'error', 'maintenance'],
    default: 'offline',
    index: true
  },
  
  // Ubicación física
  location: {
    floor: {
      type: Number
    },
    zone: {
      type: String
    },
    coordinates: {
      x: Number,
      y: Number
    },
    description: {
      type: String
    }
  },
  
  // Configuración del dispositivo
  configuration: {
    // Configuración de sectores para cámaras 360
    sectors: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    
    // Imagen de referencia (URL o base64)
    referenceImage: {
      type: String
    },
    
    // Zonas de detección (editor visual)
    detectionZones: [{
      cellId: {
        type: String,
        required: true
      },
      x: {
        type: Number,
        required: true
      },
      y: {
        type: Number,
        required: true
      },
      width: {
        type: Number,
        required: true
      },
      height: {
        type: Number,
        required: true
      },
      rotation: {
        type: Number,
        default: 0
      }
    }],
    
    // Parámetros de detección
    refreshInterval: {
      type: Number,
      default: 5000,
      min: 1000,
      max: 60000
    },
    
    detectionThreshold: {
      type: Number,
      default: 0.15,  // Umbral de confianza YOLO (0.1 = sensible, 0.4 = estricto)
      min: 0.05,
      max: 0.95
    },
    
    // Parámetros avanzados de detección YOLO
    detectionInterval: {
      type: Number,
      default: 10,  // Segundos entre detecciones automáticas
      min: 5,
      max: 60
    },
    
    minIntersection: {
      type: Number,
      default: 0.25,  // % de intersección mínima para considerar ocupado
      min: 0.10,
      max: 0.75
    },
    
    // Sistema de confirmaciones (anti falsos positivos)
    requiredConfirmations: {
      type: Number,
      default: 3,  // Número de confirmaciones consecutivas requeridas
      min: 1,
      max: 10
    },
    
    // Configuración de cámara
    camera: {
      // Tipo de cámara
      type: {
        type: String,
        enum: ['usb', 'ip'],
        default: 'usb'
      },
      
      // Para cámaras USB
      index: {
        type: Number,
        default: 0
      },
      devicePath: {
        type: String,
        default: '/dev/video0'
      },
      
      // Para cámaras IP/WiFi
      ipConfig: {
        url: {
          type: String, // RTSP, HTTP, MJPEG
          default: ''
        },
        username: {
          type: String,
          default: ''
        },
        password: {
          type: String,
          default: ''
        },
        protocol: {
          type: String,
          enum: ['rtsp', 'http', 'mjpeg', ''],
          default: ''
        },
        port: {
          type: Number,
          default: 554
        }
      },
      
      // Resolución
      resolution: {
        width: { type: Number, default: 1920 },
        height: { type: Number, default: 1080 }
      },
      
      // FPS
      fps: { type: Number, default: 30 }
    },
    
    // Configuraciones adicionales
    customSettings: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  
  // Celdas asignadas a este dispositivo
  assignedCells: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ParkingCell'
  }],
  
  // Credenciales y autenticación
  credentials: {
    token: {
      type: String
    },
    tokenExpiry: {
      type: Date
    },
    apiKey: {
      type: String
    }
  },
  
  // Monitoreo y salud
  health: {
    lastHeartbeat: {
      type: Date,
      default: Date.now,
      index: true
    },
    
    lastError: {
      message: String,
      timestamp: Date,
      code: String
    },
    
    lastDetection: {
      type: Date
    },
    
    uptime: {
      type: Number,
      default: 0
    },
    
    detectionCount: {
      type: Number,
      default: 0
    },
    
    errorCount: {
      type: Number,
      default: 0
    }
  },
  
  // Versiones de software
  software: {
    version: {
      type: String
    },
    modelVersion: {
      type: String
    },
    lastUpdate: {
      type: Date
    }
  },
  
  // Metadata
  metadata: {
    manufacturer: String,
    model: String,
    serialNumber: String,
    macAddress: String,
    ipAddress: String,
    firmwareVersion: String
  },
  
  // Flags de control
  isActive: {
    type: Boolean,
    default: true
  },
  
  autoSync: {
    type: Boolean,
    default: true
  },
  
  // Auditoría
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  collection: 'devices'
});

// Índices compuestos para búsquedas eficientes
DeviceSchema.index({ status: 1, 'health.lastHeartbeat': -1 });
DeviceSchema.index({ type: 1, isActive: 1 });
DeviceSchema.index({ 'location.zone': 1, status: 1 });

// Virtual para determinar si el dispositivo está "vivo" (heartbeat reciente)
DeviceSchema.virtual('isAlive').get(function() {
  if (!this.health.lastHeartbeat) return false;
  
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
  return this.health.lastHeartbeat > fiveMinutesAgo;
});

// Método para actualizar heartbeat
DeviceSchema.methods.updateHeartbeat = function() {
  this.health.lastHeartbeat = new Date();
  this.status = 'online';
  return this.save();
};

// Método para reportar error
DeviceSchema.methods.reportError = function(errorMessage, errorCode = 'UNKNOWN') {
  this.health.lastError = {
    message: errorMessage,
    timestamp: new Date(),
    code: errorCode
  };
  this.health.errorCount += 1;
  this.status = 'error';
  return this.save();
};

// Método para incrementar contador de detecciones
DeviceSchema.methods.recordDetection = function() {
  this.health.lastDetection = new Date();
  this.health.detectionCount += 1;
  return this.save();
};

// Middleware pre-save
DeviceSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Método estático para encontrar dispositivos offline
DeviceSchema.statics.findOfflineDevices = function(minutesThreshold = 5) {
  const thresholdDate = new Date(Date.now() - minutesThreshold * 60 * 1000);
  
  return this.find({
    'health.lastHeartbeat': { $lt: thresholdDate },
    isActive: true,
    status: { $ne: 'maintenance' }
  });
};

// Método estático para obtener estadísticas
DeviceSchema.statics.getStatistics = async function() {
  const total = await this.countDocuments({ isActive: true });
  const online = await this.countDocuments({ status: 'online', isActive: true });
  const offline = await this.countDocuments({ status: 'offline', isActive: true });
  const error = await this.countDocuments({ status: 'error', isActive: true });
  
  return {
    total,
    online,
    offline,
    error,
    onlinePercentage: total > 0 ? Math.round((online / total) * 100) : 0
  };
};

// Configuración de JSON output
DeviceSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    // Ocultar información sensible
    delete ret.credentials.token;
    delete ret.credentials.apiKey;
    delete ret.__v;
    return ret;
  }
});

const Device = mongoose.model('Device', DeviceSchema);

module.exports = Device;

