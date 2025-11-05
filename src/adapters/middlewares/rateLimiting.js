/**
 * Rate Limiting Middleware
 * 
 * Protege la API contra abuso limitando el número de requests por IP.
 * Usa express-rate-limit para implementar diferentes estrategias según el tipo de endpoint.
 */

const rateLimit = require('express-rate-limit');
const logger = require('../../core/utils/logger');

/**
 * Rate limiter general para la mayoría de endpoints
 * 500 requests por 15 minutos por IP (ajustado para SPAs con múltiples requests simultáneas)
 */
const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 500, // Límite de 500 requests por ventana (aumentado para SPAs)
    message: {
        success: false,
        message: 'Demasiadas peticiones desde esta IP, por favor intenta de nuevo más tarde.',
        retryAfter: '15 minutos'
    },
    standardHeaders: true, // Devuelve info en headers `RateLimit-*`
    legacyHeaders: false, // Deshabilita headers `X-RateLimit-*`
    handler: (req, res) => {
        logger.warn('⚠️ Rate limit excedido', {
            ip: req.ip,
            path: req.path,
            method: req.method
        });
        res.status(429).json({
            success: false,
            message: 'Demasiadas peticiones, por favor intenta más tarde.',
            retryAfter: Math.ceil(req.rateLimit.resetTime - Date.now() / 1000)
        });
    }
});

/**
 * Rate limiter estricto para autenticación
 * 5 intentos por 15 minutos por IP
 */
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 5, // Límite de 5 intentos
    skipSuccessfulRequests: true, // No contar requests exitosos
    message: {
        success: false,
        message: 'Demasiados intentos de inicio de sesión, por favor intenta de nuevo más tarde.',
        retryAfter: '15 minutos'
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        logger.warn('🚨 Rate limit de autenticación excedido', {
            ip: req.ip,
            username: req.body.username || req.body.email,
            path: req.path
        });
        res.status(429).json({
            success: false,
            message: 'Demasiados intentos de inicio de sesión. Tu cuenta ha sido temporalmente bloqueada por seguridad.',
            retryAfter: Math.ceil((req.rateLimit.resetTime - Date.now()) / 1000),
            blockedUntil: new Date(req.rateLimit.resetTime).toISOString()
        });
    }
});

/**
 * Rate limiter para creación de recursos
 * 20 requests por 15 minutos por IP
 */
const createLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 20, // Límite de 20 creaciones
    message: {
        success: false,
        message: 'Has creado demasiados recursos en poco tiempo, por favor espera.',
        retryAfter: '15 minutos'
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        logger.warn('⚠️ Rate limit de creación excedido', {
            ip: req.ip,
            path: req.path,
            method: req.method
        });
        res.status(429).json({
            success: false,
            message: 'Has alcanzado el límite de creación de recursos. Por favor espera antes de crear más.',
            retryAfter: Math.ceil((req.rateLimit.resetTime - Date.now()) / 1000)
        });
    }
});

/**
 * Rate limiter para exportaciones
 * 10 exports por hora por IP
 */
const exportLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hora
    max: 10, // Límite de 10 exportaciones
    message: {
        success: false,
        message: 'Has alcanzado el límite de exportaciones por hora.',
        retryAfter: '1 hora'
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        logger.warn('📊 Rate limit de exportación excedido', {
            ip: req.ip,
            user: req.user?.username,
            path: req.path
        });
        res.status(429).json({
            success: false,
            message: 'Has alcanzado el límite de exportaciones por hora. Las exportaciones consumen muchos recursos del servidor.',
            retryAfter: Math.ceil((req.rateLimit.resetTime - Date.now()) / 1000)
        });
    }
});

/**
 * Rate limiter flexible para APIs públicas
 * 50 requests por 15 minutos por IP
 */
const publicLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 50, // Límite de 50 requests
    message: {
        success: false,
        message: 'Demasiadas peticiones a la API pública.',
        retryAfter: '15 minutos'
    },
    standardHeaders: true,
    legacyHeaders: false
});

/**
 * Rate limiter para comandos de dispositivos IoT
 * 30 comandos por minuto por IP
 */
const deviceCommandLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minuto
    max: 30, // Límite de 30 comandos
    message: {
        success: false,
        message: 'Demasiados comandos enviados al dispositivo.',
        retryAfter: '1 minuto'
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        logger.warn('🤖 Rate limit de comandos de dispositivo excedido', {
            ip: req.ip,
            deviceId: req.params.id,
            path: req.path
        });
        res.status(429).json({
            success: false,
            message: 'Demasiados comandos enviados. Espera un momento antes de enviar más comandos al dispositivo.',
            retryAfter: Math.ceil((req.rateLimit.resetTime - Date.now()) / 1000)
        });
    }
});

module.exports = {
    generalLimiter,
    apiLimiter: generalLimiter, // Alias para uso general en API
    authLimiter,
    createLimiter,
    exportLimiter,
    publicLimiter,
    deviceCommandLimiter
};

