const mongoose = require('mongoose');

/**
 * Modelo de Rol
 * Define roles con sus permisos asociados
 */
const roleSchema = new mongoose.Schema({
  // Código único del rol (ej: MANAGER, ADMIN)
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
    index: true
  },

  // Nombre legible para UI (ej: "Gerente", "Administrador")
  name: {
    type: String,
    required: true,
    trim: true
  },

  // Descripción del rol
  description: {
    type: String,
    required: true,
    trim: true
  },

  // Array de códigos de permisos
  permissions: [{
    type: String,
    uppercase: true,
    required: true
  }],

  // Si está activo
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },

  // Roles del sistema no pueden ser eliminados (pero sí editados)
  isSystem: {
    type: Boolean,
    default: false,
    index: true
  },

  // Nivel del rol (para jerarquía)
  // 1 = Usuario básico, 2 = Recepcionista, 3 = Analista, 4 = Gerente, 5 = Administrador
  level: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
    index: true
  },

  // Color para UI (opcional)
  color: {
    type: String,
    default: '#6B7280' // gray-500
  },

  // Icono para UI (opcional)
  icon: {
    type: String,
    default: 'user'
  },

  // Orden de visualización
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

// Índices
roleSchema.index({ level: 1, isActive: 1 });
roleSchema.index({ isSystem: 1, isActive: 1 });

// Middleware: Prevenir eliminación de roles del sistema
roleSchema.pre('deleteOne', { document: true, query: false }, async function(next) {
  if (this.isSystem) {
    throw new Error('No se pueden eliminar roles del sistema');
  }
  next();
});

// Middleware: Prevenir eliminación de roles asignados a usuarios
roleSchema.pre('deleteOne', { document: true, query: false }, async function(next) {
  const User = mongoose.model('User');
  
  const usersWithRole = await User.countDocuments({ role: this.code });
  
  if (usersWithRole > 0) {
    throw new Error(`No se puede eliminar: ${usersWithRole} usuario(s) tienen este rol`);
  }

  next();
});

// Middleware: Validar permisos antes de guardar
roleSchema.pre('save', async function(next) {
  if (this.isModified('permissions')) {
    const Permission = mongoose.model('Permission');
    const validation = await Permission.validateCodes(this.permissions);
    
    if (!validation.valid) {
      throw new Error(`Permisos inválidos: ${validation.invalidCodes.join(', ')}`);
    }
  }
  next();
});

// Método estático: Obtener rol con permisos expandidos
roleSchema.statics.getWithPermissions = async function(code) {
  const role = await this.findOne({ code, isActive: true });
  
  if (!role) {
    return null;
  }

  const Permission = mongoose.model('Permission');
  const permissions = await Permission.find({ 
    code: { $in: role.permissions }, 
    isActive: true 
  }).sort({ category: 1, order: 1, name: 1 });

  return {
    ...role.toJSON(),
    permissionsDetail: permissions
  };
};

// Método estático: Obtener roles por nivel
roleSchema.statics.getByLevel = function(minLevel, maxLevel = 5) {
  return this.find({ 
    level: { $gte: minLevel, $lte: maxLevel }, 
    isActive: true 
  }).sort({ level: 1, order: 1 });
};

// Método de instancia: Verificar si tiene un permiso
roleSchema.methods.hasPermission = function(permissionCode) {
  return this.permissions.includes(permissionCode);
};

// Método de instancia: Verificar si tiene alguno de los permisos
roleSchema.methods.hasAnyPermission = function(permissionCodes) {
  return permissionCodes.some(code => this.permissions.includes(code));
};

// Método de instancia: Verificar si tiene todos los permisos
roleSchema.methods.hasAllPermissions = function(permissionCodes) {
  return permissionCodes.every(code => this.permissions.includes(code));
};

// Método de instancia: Agregar permisos
roleSchema.methods.addPermissions = async function(permissionCodes) {
  const Permission = mongoose.model('Permission');
  const validation = await Permission.validateCodes(permissionCodes);
  
  if (!validation.valid) {
    throw new Error(`Permisos inválidos: ${validation.invalidCodes.join(', ')}`);
  }

  // Agregar solo permisos que no tenga ya
  const newPermissions = permissionCodes.filter(code => !this.permissions.includes(code));
  this.permissions.push(...newPermissions);
  
  return this.save();
};

// Método de instancia: Remover permisos
roleSchema.methods.removePermissions = function(permissionCodes) {
  this.permissions = this.permissions.filter(code => !permissionCodes.includes(code));
  return this.save();
};

// Método de instancia: Reemplazar permisos
roleSchema.methods.setPermissions = async function(permissionCodes) {
  const Permission = mongoose.model('Permission');
  const validation = await Permission.validateCodes(permissionCodes);
  
  if (!validation.valid) {
    throw new Error(`Permisos inválidos: ${validation.invalidCodes.join(', ')}`);
  }

  this.permissions = permissionCodes;
  return this.save();
};

// Método estático: Obtener estadísticas de roles
roleSchema.statics.getStats = async function() {
  let User;
  try {
    User = mongoose.model('User');
  } catch (error) {
    // Si el modelo User no está registrado, devolver estadísticas básicas
    const totalRoles = await this.countDocuments();
    const activeRoles = await this.countDocuments({ isActive: true });
    const systemRoles = await this.countDocuments({ isSystem: true });
    
    return {
      totalRoles,
      activeRoles,
      systemRoles,
      usersByRole: []
    };
  }
  
  const [totalRoles, activeRoles, systemRoles, roles] = await Promise.all([
    this.countDocuments(),
    this.countDocuments({ isActive: true }),
    this.countDocuments({ isSystem: true }),
    this.find({ isActive: true })
  ]);
  
  const usersByRole = await Promise.all(roles.map(async (role) => {
    const count = await User.countDocuments({ role: role.code });
    return {
      code: role.code,
      name: role.name,
      level: role.level,
      permissionCount: role.permissions.length,
      count
    };
  }));

  return {
    totalRoles,
    activeRoles,
    systemRoles,
    usersByRole: usersByRole.sort((a, b) => b.level - a.level)
  };
};

const Role = mongoose.model('Role', roleSchema);

module.exports = Role;

