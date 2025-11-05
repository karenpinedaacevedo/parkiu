const mongoose = require('mongoose');

const systemAlertSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: ['error', 'warning', 'success', 'info'],
    default: 'info'
  },
  priority: {
    type: String,
    required: true,
    enum: ['high', 'medium', 'low'],
    default: 'medium'
  },
  message: {
    type: String,
    required: true
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  isActive: {
    type: Boolean,
    default: true
  },
  expiresAt: {
    type: Date,
    default: null
  },
  createdBy: {
    type: String,
    required: true
  },
  createdDate: {
    type: Date,
    default: Date.now
  },
  lastModifiedDate: {
    type: Date,
    default: Date.now
  }
});

// Índices para mejorar el rendimiento de consultas
systemAlertSchema.index({ isActive: 1, expiresAt: 1 });
systemAlertSchema.index({ priority: 1, type: 1 });

const SystemAlert = mongoose.model('SystemAlert', systemAlertSchema);

module.exports = SystemAlert;

