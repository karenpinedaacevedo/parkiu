const mongoose = require('mongoose');

const alertConfigurationSchema = new mongoose.Schema({
  // Configuración general de monitoreo
  monitoringEnabled: {
    type: Boolean,
    default: true
  },
  intervalMinutes: {
    type: Number,
    default: 5,
    min: 1,
    max: 60
  },
  
  // Configuración de monitoreo de ocupación
  occupancy: {
    enabled: {
      type: Boolean,
      default: true
    },
    highThreshold: {
      type: Number,
      default: 90,
      min: 50,
      max: 100
    },
    normalThreshold: {
      type: Number,
      default: 80,
      min: 0,
      max: 100
    }
  },
  
  // Configuración de monitoreo de dispositivos
  devices: {
    enabled: {
      type: Boolean,
      default: true
    },
    offlineMinutes: {
      type: Number,
      default: 5,
      min: 1,
      max: 60
    },
    alertOnOffline: {
      type: Boolean,
      default: true
    },
    alertOnError: {
      type: Boolean,
      default: true
    },
    alertOnLowConfidence: {
      type: Boolean,
      default: false
    },
    lowConfidenceThreshold: {
      type: Number,
      default: 0.7,
      min: 0.5,
      max: 0.95
    }
  },
  
  // Configuración de monitoreo de reservas
  reservations: {
    enabled: {
      type: Boolean,
      default: true
    },
    alertOnExpired: {
      type: Boolean,
      default: true
    },
    alertOnNoShow: {
      type: Boolean,
      default: true
    },
    noShowMinutes: {
      type: Number,
      default: 15,
      min: 5,
      max: 60
    }
  },
  
  // Campos legacy (mantener para retrocompatibilidad)
  occupancyThreshold: {
    type: Number,
    default: 90
  },
  normalOccupancyThreshold: {
    type: Number,
    default: 80
  },
  
  // Auditoría
  lastModifiedBy: {
    type: String,
    default: 'system'
  },
  lastModifiedDate: {
    type: Date,
    default: Date.now
  }
});

const AlertConfiguration = mongoose.model('AlertConfiguration', alertConfigurationSchema);

module.exports = AlertConfiguration;


