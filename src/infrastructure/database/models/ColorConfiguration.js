const mongoose = require('mongoose');

/**
 * Schema para la configuración de colores del sistema de parqueadero
 * Permite personalizar los colores de cada estado de celda
 */
const colorConfigurationSchema = new mongoose.Schema({
  // Identificador único de la configuración (solo debe haber una activa)
  name: {
    type: String,
    required: true,
    default: 'default',
    unique: true
  },
  
  // Colores para cada estado de celda
  colors: {
    // Celda disponible (verde)
    disponible: {
      background: { type: String, default: 'bg-green-100' },
      border: { type: String, default: 'border-green-500' },
      text: { type: String, default: 'text-green-700' },
      hex: { type: String, default: '#22c55e' } // Para uso en CSS inline o mobile
    },
    
    // Celda ocupada (rojo)
    ocupada: {
      background: { type: String, default: 'bg-red-100' },
      border: { type: String, default: 'border-red-500' },
      text: { type: String, default: 'text-red-700' },
      hex: { type: String, default: '#ef4444' }
    },
    
    // Celda reservada (amarillo)
    reservada: {
      background: { type: String, default: 'bg-yellow-100' },
      border: { type: String, default: 'border-yellow-500' },
      text: { type: String, default: 'text-yellow-700' },
      hex: { type: String, default: '#eab308' }
    },
    
    // Entrada (azul)
    entrada: {
      background: { type: String, default: 'bg-blue-100' },
      border: { type: String, default: 'border-blue-500' },
      text: { type: String, default: 'text-blue-700' },
      hex: { type: String, default: '#3b82f6' }
    },
    
    // Salida (púrpura)
    salida: {
      background: { type: String, default: 'bg-purple-100' },
      border: { type: String, default: 'border-purple-500' },
      text: { type: String, default: 'text-purple-700' },
      hex: { type: String, default: '#a855f7' }
    },
    
    // Entrada-Salida bidireccional (amarillo/naranja)
    entradaSalida: {
      background: { type: String, default: 'bg-amber-100' },
      border: { type: String, default: 'border-amber-500' },
      text: { type: String, default: 'text-amber-700' },
      hex: { type: String, default: '#f59e0b' }
    },
    
    // Celda inhabilitada (gris)
    inhabilitada: {
      background: { type: String, default: 'bg-gray-200' },
      border: { type: String, default: 'border-gray-400' },
      text: { type: String, default: 'text-gray-600' },
      hex: { type: String, default: '#9ca3af' }
    },
    
    // Celda vacía (blanco/gris claro)
    vacia: {
      background: { type: String, default: 'bg-white' },
      border: { type: String, default: 'border-gray-300' },
      text: { type: String, default: 'text-gray-500' },
      hex: { type: String, default: '#ffffff' }
    }
  },
  
  // Indica si esta configuración está activa
  isActive: {
    type: Boolean,
    default: true
  },
  
  // Metadatos
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  lastModifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  versionKey: false
});

// Middleware para actualizar la fecha de modificación
colorConfigurationSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Middleware para asegurar que solo una configuración esté activa
colorConfigurationSchema.pre('save', async function(next) {
  if (this.isModified('isActive') && this.isActive) {
    await this.constructor.updateMany(
      { _id: { $ne: this._id }, isActive: true },
      { $set: { isActive: false } }
    );
  }
  next();
});

// Índice para búsqueda rápida de la configuración activa
colorConfigurationSchema.index({ isActive: 1 });

module.exports = mongoose.model('ColorConfiguration', colorConfigurationSchema);


