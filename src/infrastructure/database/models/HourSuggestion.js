const mongoose = require('mongoose');

/**
 * HourSuggestion Model
 * Modelo para almacenar sugerencias de horarios óptimos para parquear
 * Usado por la app móvil para informar a los usuarios
 */
const hourSuggestionSchema = new mongoose.Schema({
  dayOfWeek: {
    type: String,
    required: true,
    enum: ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'],
    description: 'Día de la semana para la sugerencia'
  },
  suggestedHours: {
    type: [String],
    required: true,
    description: 'Lista de rangos de horas sugeridas (ej: ["8:00-10:00", "14:00-16:00"])'
  },
  reason: {
    type: String,
    default: 'Basado en patrones históricos',
    description: 'Razón de la sugerencia'
  },
  isActive: {
    type: Boolean,
    default: true,
    description: 'Si la sugerencia está activa para mostrarse en la app'
  },
  priority: {
    type: Number,
    default: 5,
    min: 1,
    max: 10,
    description: 'Prioridad de la sugerencia (1-10, mayor = más importante)'
  },
  metadata: {
    type: Map,
    of: mongoose.Schema.Types.Mixed,
    default: {},
    description: 'Metadatos adicionales'
  }
}, {
  timestamps: true, // createdAt, updatedAt
  collection: 'hoursuggestions'
});

// Índices para optimizar consultas
hourSuggestionSchema.index({ dayOfWeek: 1, isActive: 1 });
hourSuggestionSchema.index({ priority: -1 });

// Método para obtener sugerencias del día actual
hourSuggestionSchema.statics.findByToday = async function() {
  const days = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const today = days[new Date().getDay()];
  
  return this.find({ dayOfWeek: today, isActive: true })
    .sort({ priority: -1 })
    .exec();
};

// Método para obtener sugerencias activas
hourSuggestionSchema.statics.findActive = async function() {
  return this.find({ isActive: true })
    .sort({ dayOfWeek: 1, priority: -1 })
    .exec();
};

const HourSuggestion = mongoose.model('HourSuggestion', hourSuggestionSchema);

module.exports = HourSuggestion;

