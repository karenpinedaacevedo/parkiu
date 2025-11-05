const jwt = require('jsonwebtoken');

/**
 * Middleware de autenticación para dispositivos IoT
 * Verifica el token JWT y agrega la información del dispositivo a req.device
 */
function authenticateDevice(req, res, next) {
  try {
    // Obtener el token del header Authorization
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ success: false, message: 'Authorization header missing' });
    }

    // Formato esperado: "Bearer <token>"
    const parts = authHeader.split(' ');

    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return res.status(401).json({ success: false, message: 'Invalid authorization header format. Use: Bearer <token>' });
    }

    const token = parts[1];

    // Verificar el token
    const jwtSecret = process.env.JWT_SECRET;
    
    if (!jwtSecret) {
      throw new Error('JWT_SECRET is required in environment variables');
    }
    
    const decoded = jwt.verify(token, jwtSecret);

    // Verificar que es un token de dispositivo
    if (decoded.type !== 'device') {
      return res.status(401).json({ success: false, message: 'Invalid token type. Device token required.' });
    }

    // Verificar que tiene el deviceId
    if (!decoded.deviceId) {
      return res.status(401).json({ success: false, message: 'Invalid device token. Missing deviceId.' });
    }

    // Agregar información del dispositivo a la request
    req.device = {
      deviceId: decoded.deviceId,
      type: decoded.type,
      permissions: decoded.permissions || [],
      tokenExp: decoded.exp
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token expired' });
    }

    next(error);
  }
}

/**
 * Middleware para verificar permisos específicos del dispositivo
 */
function requireDevicePermission(...requiredPermissions) {
  return (req, res, next) => {
    try {
      if (!req.device) {
        return res.status(401).json({ success: false, message: 'Device authentication required' });
      }

      const devicePermissions = req.device.permissions || [];

      // Verificar si el dispositivo tiene todos los permisos requeridos
      const hasAllPermissions = requiredPermissions.every(permission =>
        devicePermissions.includes(permission)
      );

      if (!hasAllPermissions) {
        return res.status(401).json({ 
          success: false, 
          message: `Insufficient permissions. Required: ${requiredPermissions.join(', ')}`
        });
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

/**
 * Middleware opcional de autenticación de dispositivo
 * Si hay token, lo valida, pero no es obligatorio
 */
function optionalDeviceAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return next();
    }

    const parts = authHeader.split(' ');

    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return next();
    }

    const token = parts[1];
    const jwtSecret = process.env.JWT_SECRET;
    
    if (!jwtSecret) {
      return next();
    }

    try {
      const decoded = jwt.verify(token, jwtSecret);

      if (decoded.type === 'device' && decoded.deviceId) {
        req.device = {
          deviceId: decoded.deviceId,
          type: decoded.type,
          permissions: decoded.permissions || []
        };
      }
    } catch (err) {
      // Token inválido pero no es obligatorio, continuar
    }

    next();
  } catch (error) {
    next(error);
  }
}

/**
 * Middleware para logging de actividad de dispositivos
 */
function logDeviceActivity(req, res, next) {
  if (req.device) {
    console.log(`[DEVICE ACTIVITY] ${req.device.deviceId} - ${req.method} ${req.path}`);
  }
  next();
}

module.exports = {
  authenticateDevice,
  requireDevicePermission,
  optionalDeviceAuth,
  logDeviceActivity
};

