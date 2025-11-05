const mongoose = require('mongoose');

/**
 * Modelo de Configuración de Reportes
 * Almacena la configuración de reportes automáticos, alertas y umbrales del sistema
 */
const ReportConfigurationSchema = new mongoose.Schema({
  // Configuración de Reportes Automáticos
  reportesAutomaticos: {
    type: Boolean,
    default: true,
    required: true
  },
  
  frecuenciaReportes: {
    type: String,
    enum: ['daily', 'weekly', 'monthly'],
    default: 'weekly',
    required: true
  },
  
  destinatarios: [{
    type: String,
    validate: {
      validator: function(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      },
      message: props => `${props.value} no es un email válido`
    }
  }],
  
  tiposReporte: [{
    type: String,
    enum: ['ocupacion', 'usuarios', 'reservas', 'ingresos', 'mantenimiento']
  }],
  
  // Configuración de Alertas
  alertas: {
    ocupacionCritica: {
      type: Boolean,
      default: true
    },
    mantenimiento: {
      type: Boolean,
      default: true
    },
    errores: {
      type: Boolean,
      default: true
    },
    nuevosUsuarios: {
      type: Boolean,
      default: false
    }
  },
  
  // Umbrales del Sistema
  umbrales: {
    ocupacionCritica: {
      type: Number,
      min: 0,
      max: 100,
      default: 90
    },
    tiempoRespuesta: {
      type: Number,
      min: 0,
      default: 5
    },
    erroresPorHora: {
      type: Number,
      min: 0,
      default: 10
    }
  },
  
  // Control de configuración activa (solo una puede estar activa)
  isActive: {
    type: Boolean,
    default: true
  },
  
  // Metadatos
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  collection: 'reportconfigurations'
});

// Índices
ReportConfigurationSchema.index({ isActive: 1 });
ReportConfigurationSchema.index({ createdAt: -1 });

// Métodos de instancia
ReportConfigurationSchema.methods.toJSON = function() {
  const obj = this.toObject();
  obj.id = obj._id;
  delete obj._id;
  delete obj.__v;
  return obj;
};

// Métodos estáticos
ReportConfigurationSchema.statics.getActive = async function() {
  return await this.findOne({ isActive: true });
};

ReportConfigurationSchema.statics.deactivateAll = async function() {
  return await this.updateMany({}, { isActive: false });
};

module.exports = mongoose.model('ReportConfiguration', ReportConfigurationSchema);

