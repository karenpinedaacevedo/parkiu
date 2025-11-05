const mongoose = require('mongoose');

const parkingLayoutSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    default: 'Distribución Principal'
  },
  rows: {
    type: Number,
    required: true,
    min: 1,
    max: 30
  },
  cols: {
    type: Number,
    required: true,
    min: 1,
    max: 30
  },
  grid: [{
    row: {
      type: Number,
      required: true
    },
    col: {
      type: Number,
      required: true
    },
    type: {
      type: String,
      required: true,
      enum: ['empty', 'parking', 'entrance', 'exit', 'entrance-exit', 'disabled']
    },
    cellNumber: {
      type: Number,
      required: function() {
        return this.type === 'parking';
      }
    }
  }],
  isActive: {
    type: Boolean,
    default: true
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
    default: 'system'
  },
  lastModifiedDate: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: false,
  versionKey: false
});

// Índices
parkingLayoutSchema.index({ isActive: 1 });
parkingLayoutSchema.index({ createdDate: -1 });

// Middleware para actualizar lastModifiedDate
parkingLayoutSchema.pre('save', function(next) {
  this.lastModifiedDate = new Date();
  next();
});

parkingLayoutSchema.pre(['updateOne', 'findOneAndUpdate'], function(next) {
  this.set({ lastModifiedDate: new Date() });
  next();
});

module.exports = mongoose.model('ParkingLayout', parkingLayoutSchema);

