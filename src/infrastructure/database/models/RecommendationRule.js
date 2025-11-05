const mongoose = require('mongoose');

/**
 * Modelo de Regla de Recomendación
 * Permite al usuario configurar sus propias reglas de negocio
 */
const recommendationRuleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: false,
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: ['optimizacion', 'mantenimiento', 'expansion'],
    default: 'optimizacion'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  priority: {
    type: Number,
    default: 1,
    min: 1,
    max: 10
  },
  // Condiciones de la regla
  conditions: {
    // Ocupación
    occupancyMin: { type: Number, min: 0, max: 100 },
    occupancyMax: { type: Number, min: 0, max: 100 },
    
    // Usuarios
    usersMin: { type: Number, min: 0 },
    usersMax: { type: Number, min: 0 },
    
    // Celdas inhabilitadas
    disabledCellsMin: { type: Number, min: 0 },
    disabledCellsMax: { type: Number, min: 0 },
    
    // Celdas totales
    totalCellsMin: { type: Number, min: 0 },
    totalCellsMax: { type: Number, min: 0 }
  },
  // Mensaje que se muestra cuando la regla se cumple
  message: {
    type: String,
    required: true,
    trim: true
  },
  // Template de mensaje con variables
  messageTemplate: {
    type: String,
    required: false,
    trim: true
  },
  // Metadata adicional
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  createdBy: {
    type: String,
    required: true
  },
  createdDate: {
    type: Date,
    default: Date.now
  },
  lastModifiedBy: {
    type: String,
    required: false
  },
  lastModifiedDate: {
    type: Date,
    default: Date.now
  }
});

// Índices
recommendationRuleSchema.index({ isActive: 1, category: 1 });
recommendationRuleSchema.index({ priority: -1 });

// Método para evaluar si una regla se cumple
recommendationRuleSchema.methods.evaluate = function(systemState) {
  const { occupancyRate, activeUsers, disabledCells, totalCells } = systemState;
  
  // Evaluar cada condición
  const conditions = this.conditions;
  
  // Ocupación
  if (conditions.occupancyMin !== undefined && occupancyRate < conditions.occupancyMin) return false;
  if (conditions.occupancyMax !== undefined && occupancyRate > conditions.occupancyMax) return false;
  
  // Usuarios
  if (conditions.usersMin !== undefined && activeUsers < conditions.usersMin) return false;
  if (conditions.usersMax !== undefined && activeUsers > conditions.usersMax) return false;
  
  // Celdas inhabilitadas
  if (conditions.disabledCellsMin !== undefined && disabledCells < conditions.disabledCellsMin) return false;
  if (conditions.disabledCellsMax !== undefined && disabledCells > conditions.disabledCellsMax) return false;
  
  // Celdas totales
  if (conditions.totalCellsMin !== undefined && totalCells < conditions.totalCellsMin) return false;
  if (conditions.totalCellsMax !== undefined && totalCells > conditions.totalCellsMax) return false;
  
  return true;
};

// Método para generar el mensaje con variables
recommendationRuleSchema.methods.generateMessage = function(systemState) {
  if (!this.messageTemplate) {
    return this.message;
  }
  
  const { occupancyRate, activeUsers, disabledCells, totalCells } = systemState;
  
  // Calcular celdas necesarias (20% del total)
  const neededCells = Math.ceil(totalCells * 0.2);
  
  // Reemplazar variables en el template
  let message = this.messageTemplate;
  
  // Soportar variables en inglés (legacy)
  message = message.replace(/\{occupancyRate\}/g, Math.round(occupancyRate));
  message = message.replace(/\{activeUsers\}/g, activeUsers);
  message = message.replace(/\{disabledCells\}/g, disabledCells);
  message = message.replace(/\{totalCells\}/g, totalCells);
  message = message.replace(/\{neededCells\}/g, neededCells);
  
  // Soportar variables en español
  message = message.replace(/\{porcentajeOcupacion\}/g, Math.round(occupancyRate));
  message = message.replace(/\{usuariosActivos\}/g, activeUsers);
  message = message.replace(/\{celdasInhabilitadas\}/g, disabledCells);
  message = message.replace(/\{totalCeldas\}/g, totalCells);
  message = message.replace(/\{celdasNecesarias\}/g, neededCells);
  
  return message;
};

const RecommendationRule = mongoose.model('RecommendationRule', recommendationRuleSchema);

module.exports = RecommendationRule;


