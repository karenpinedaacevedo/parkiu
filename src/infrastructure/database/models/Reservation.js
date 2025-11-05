const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  userName: {
    type: String,
    required: true
  },
  userEmail: {
    type: String,
    required: true
  },
  userPhone: {
    type: String,
    required: true
  },
  cellId: {
    type: String,
    required: true,
    index: true
  },
  cellLocation: {
    type: String,
    required: true
  },
  startTime: {
    type: Date,
    required: true,
    index: true
  },
  endTime: {
    type: Date,
    required: true,
    index: true
  },
  status: {
    type: String,
    enum: ['activa', 'completada', 'cancelada', 'expirada'],
    default: 'activa',
    required: true,
    index: true
  },
  priority: {
    type: String,
    enum: ['baja', 'media', 'alta', 'urgente'],
    default: 'media',
    required: true
  },
  notes: {
    type: String,
    maxlength: 500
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
  },
  lastModifiedBy: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

// Índices compuestos para consultas eficientes
reservationSchema.index({ userId: 1, status: 1 });
reservationSchema.index({ cellId: 1, status: 1 });
reservationSchema.index({ startTime: 1, endTime: 1 });
reservationSchema.index({ status: 1, priority: 1 });

// Middleware para actualizar lastModifiedDate
reservationSchema.pre('save', function(next) {
  this.lastModifiedDate = new Date();
  next();
});

// Middleware para actualizar lastModifiedDate en updates
reservationSchema.pre('findOneAndUpdate', function(next) {
  this.set({ lastModifiedDate: new Date() });
  next();
});

module.exports = mongoose.model('Reservation', reservationSchema);
