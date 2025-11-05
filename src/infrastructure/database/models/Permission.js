const mongoose = require('mongoose');

/**
 * Modelo de Permiso
 * Almacena todos los permisos del sistema de forma dinámica
 */
const permissionSchema = new mongoose.Schema({
  // Código único del permiso (ej: CAN_VIEW_USERS)
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
    index: true
  },

  // Nombre legible para UI (ej: "Ver Usuarios")
  name: {
    type: String,
    required: true,
    trim: true
  },

  // Descripción detallada del permiso
  description: {
    type: String,
    required: true,
    trim: true
  },

  // Categoría para agrupar en UI (ej: "Usuarios", "Reportes", "Dispositivos")
  category: {
    type: String,
    required: true,
    enum: [
      'Usuarios',
      'Celdas',
      'Reservas',
      'Dispositivos',
      'Dashboard',
      'Reportes',
      'Alertas',
      'Reglas',
      'Configuración',
      'Auditoría',
      'Sistema'
    ],
    index: true
  },

  // Módulo técnico del backend (para rutas y middleware)
  module: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
    index: true
  },

  // Si está activo (permite desactivar sin eliminar)
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },

  // Permisos del sistema no pueden ser eliminados
  isSystem: {
    type: Boolean,
    default: false,
    index: true
  },

  // Permisos que requiere este permiso (dependencias)
  dependsOn: [{
    type: String,
    uppercase: true
  }],

  // Orden de visualización en la UI
  order: {
    type: Number,
    default: 0
  },

  // Auditoría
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
  toJSON: {
    transform: function(doc, ret) {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
});

// Índices compuestos para búsquedas eficientes
permissionSchema.index({ category: 1, isActive: 1 });
permissionSchema.index({ module: 1, isActive: 1 });
permissionSchema.index({ isSystem: 1, isActive: 1 });

// Middleware: Prevenir eliminación de permisos del sistema
permissionSchema.pre('deleteOne', { document: true, query: false }, async function(next) {
  if (this.isSystem) {
    throw new Error('No se pueden eliminar permisos del sistema');
  }
  next();
});

// Middleware: Prevenir eliminación de permisos en uso
permissionSchema.pre('deleteOne', { document: true, query: false }, async function(next) {
  const Role = mongoose.model('Role');
  const User = mongoose.model('User');
  
  // Verificar si algún rol tiene este permiso
  const rolesWithPermission = await Role.countDocuments({ 
    permissions: this.code 
  });
  
  if (rolesWithPermission > 0) {
    throw new Error(`No se puede eliminar: ${rolesWithPermission} rol(es) tienen este permiso`);
  }

  // Verificar si algún usuario tiene este permiso personalizado
  const usersWithPermission = await User.countDocuments({ 
    customPermissions: this.code 
  });
  
  if (usersWithPermission > 0) {
    throw new Error(`No se puede eliminar: ${usersWithPermission} usuario(s) tienen este permiso`);
  }

  next();
});

// Método estático: Obtener permisos por categoría
permissionSchema.statics.getByCategory = function(category) {
  return this.find({ category, isActive: true }).sort({ order: 1, name: 1 });
};

// Método estático: Obtener permisos por módulo
permissionSchema.statics.getByModule = function(module) {
  return this.find({ module, isActive: true }).sort({ order: 1, name: 1 });
};

// Método estático: Validar si un código de permiso existe y está activo
permissionSchema.statics.isValid = async function(code) {
  const permission = await this.findOne({ code, isActive: true });
  return !!permission;
};

// Método estático: Validar múltiples permisos
permissionSchema.statics.validateCodes = async function(codes) {
  const validPermissions = await this.find({ 
    code: { $in: codes }, 
    isActive: true 
  }).select('code');
  
  const validCodes = validPermissions.map(p => p.code);
  const invalidCodes = codes.filter(code => !validCodes.includes(code));
  
  return {
    valid: invalidCodes.length === 0,
    validCodes,
    invalidCodes
  };
};

// Método de instancia: Verificar dependencias
permissionSchema.methods.checkDependencies = async function() {
  if (!this.dependsOn || this.dependsOn.length === 0) {
    return { satisfied: true, missing: [] };
  }

  const Permission = mongoose.model('Permission');
  const existingPermissions = await Permission.find({ 
    code: { $in: this.dependsOn }, 
    isActive: true 
  }).select('code');

  const existingCodes = existingPermissions.map(p => p.code);
  const missing = this.dependsOn.filter(code => !existingCodes.includes(code));

  return {
    satisfied: missing.length === 0,
    missing
  };
};

const Permission = mongoose.model('Permission', permissionSchema);

module.exports = Permission;





