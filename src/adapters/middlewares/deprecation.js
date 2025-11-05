/**
 * Middleware de Deprecation
 * 
 * Marca endpoints como deprecated y sugiere alternativas.
 * Registra en logs el uso de endpoints legacy para monitoreo.
 */

const logger = require('../../core/utils/logger');

/**
 * Crea un middleware de deprecation para un endpoint
 * 
 * @param {string} newEndpoint - Endpoint que debe usarse en su lugar
 * @param {string} version - Versión en la que se eliminará (default: '3.0.0')
 * @param {string} message - Mensaje adicional opcional
 * @returns {Function} Middleware de Express
 */
const deprecationMiddleware = (newEndpoint, version = '3.0.0', message = '') => {
  return (req, res, next) => {
    const deprecationWarning = {
      deprecated: true,
      currentEndpoint: `${req.method} ${req.originalUrl}`,
      newEndpoint: newEndpoint,
      removeVersion: version,
      message: message || `Este endpoint está deprecated. Usar ${newEndpoint} en su lugar.`,
      timestamp: new Date().toISOString(),
      ip: req.ip || req.connection.remoteAddress,
      userAgent: req.get('user-agent')
    };

    // Agregar headers de deprecation
    res.setHeader('X-Deprecated', 'true');
    res.setHeader('X-Deprecated-Endpoint', req.originalUrl);
    res.setHeader('X-New-Endpoint', newEndpoint);
    res.setHeader('X-Remove-Version', version);

    // Log de warning
    logger.warn('⚠️ ENDPOINT DEPRECATED USADO:', deprecationWarning);

    // Continuar con el handler normal
    next();
  };
};

/**
 * Middleware para marcar controllers completos como deprecated
 * 
 * @param {string} newController - Controller que debe usarse
 * @param {string} version - Versión en la que se eliminará
 * @returns {Function} Middleware de Express
 */
const deprecateController = (newController, version = '3.0.0') => {
  return (req, res, next) => {
    logger.warn(`⚠️ CONTROLLER DEPRECATED: ${req.originalUrl} → Usar ${newController}`);
    
    res.setHeader('X-Deprecated-Controller', 'true');
    res.setHeader('X-New-Controller', newController);
    res.setHeader('X-Remove-Version', version);
    
    next();
  };
};

/**
 * Middleware para endpoints que serán eliminados pronto
 * Retorna un warning en el response body
 * 
 * @param {string} newEndpoint - Endpoint de reemplazo
 * @param {string} removeDate - Fecha estimada de eliminación
 * @returns {Function} Middleware de Express
 */
const criticalDeprecation = (newEndpoint, removeDate) => {
  return (req, res, next) => {
    logger.error(`🚨 CRITICAL DEPRECATION: ${req.method} ${req.originalUrl}`);
    logger.error(`   → Migrar a: ${newEndpoint}`);
    logger.error(`   → Fecha de eliminación: ${removeDate}`);

    // Interceptar el response para agregar warning
    const originalJson = res.json.bind(res);
    res.json = function(data) {
      const responseWithWarning = {
        ...data,
        _deprecation: {
          critical: true,
          message: `Este endpoint se eliminará el ${removeDate}. Migrar a ${newEndpoint}`,
          currentEndpoint: `${req.method} ${req.originalUrl}`,
          newEndpoint: newEndpoint,
          removeDate: removeDate
        }
      };
      return originalJson(responseWithWarning);
    };

    next();
  };
};

module.exports = {
  deprecationMiddleware,
  deprecateController,
  criticalDeprecation
};

