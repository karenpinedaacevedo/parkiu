const mongoose = require('mongoose');
const crypto = require('crypto');

/**
 * Modelo de Token de Recuperación de Contraseña
 * Tokens temporales para restablecer contraseñas olvidadas
 */
const PasswordResetTokenSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  token: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  
  // Token válido por 1 hora
  expiresAt: {
    type: Date,
    required: true,
    default: () => new Date(Date.now() + 60 * 60 * 1000), // 1 hora
    index: true
  },
  
  // Si ya fue usado
  used: {
    type: Boolean,
    default: false
  },
  
  // Cuándo fue usado
  usedAt: {
    type: Date
  },
  
  // IP desde donde se solicitó
  requestIp: {
    type: String
  },
  
  // IP desde donde se usó
  usedIp: {
    type: String
  }
}, {
  timestamps: true,
  collection: 'passwordresettokens'
});

// Índice TTL para borrar tokens expirados automáticamente
PasswordResetTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Método estático para generar token
PasswordResetTokenSchema.statics.generateToken = function() {
  return crypto.randomBytes(32).toString('hex');
};

// Método de instancia para verificar si está expirado
PasswordResetTokenSchema.methods.isExpired = function() {
  return this.expiresAt < new Date();
};

// Método de instancia para verificar si es válido
PasswordResetTokenSchema.methods.isValid = function() {
  return !this.used && !this.isExpired();
};

module.exports = mongoose.model('PasswordResetToken', PasswordResetTokenSchema);


