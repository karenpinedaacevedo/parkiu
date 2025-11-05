/**
 * Request Logger Middleware
 * 
 * Logging estructurado de todas las peticiones HTTP entrantes.
 * Registra: método, URL, headers, body, duración, status, usuario, etc.
 */

const logger = require('../../core/utils/logger');
const onFinished = require('on-finished');

/**
 * Middleware principal de logging de requests
 */
const requestLogger = (req, res, next) => {
    // Registrar tiempo de inicio
    const startTime = Date.now();
    
    // Información inicial del request
    const requestInfo = {
        method: req.method,
        url: req.originalUrl || req.url,
        path: req.path,
        query: req.query,
        ip: req.ip || req.connection?.remoteAddress,
        userAgent: req.get('user-agent'),
        referer: req.get('referer'),
        contentType: req.get('content-type'),
        contentLength: req.get('content-length')
    };
    
    // Registrar inicio del request (solo en desarrollo)
    if (process.env.NODE_ENV === 'development') {
        logger.debug('📥 Request entrante', requestInfo);
    }
    
    // Capturar cuando la respuesta termine
    onFinished(res, (err, res) => {
        const duration = Date.now() - startTime;
        const statusCode = res.statusCode;
        
        // Determinar nivel de log según status code
        let logLevel = 'info';
        let emoji = '✅';
        
        if (statusCode >= 500) {
            logLevel = 'error';
            emoji = '❌';
        } else if (statusCode >= 400) {
            logLevel = 'warn';
            emoji = '⚠️';
        } else if (statusCode >= 300) {
            logLevel = 'info';
            emoji = '🔄';
        }
        
        // Log completo
        const logData = {
            ...requestInfo,
            statusCode,
            duration: `${duration}ms`,
            user: req.user?.username || req.user?.email || 'anonymous',
            userId: req.user?.id,
            responseSize: res.get('content-length'),
            error: err ? err.message : undefined
        };
        
        // Mensaje descriptivo
        const message = `${emoji} ${req.method} ${req.path} - ${statusCode} (${duration}ms)`;
        
        // Registrar según nivel
        logger[logLevel](message, logData);
        
        // Si es un error 500, registrar adicionalmente
        if (statusCode >= 500) {
            logger.error('🚨 Error del servidor', {
                ...logData,
                stack: err?.stack
            });
        }
    });
    
    next();
};

/**
 * Middleware para registrar body de requests (solo para debugging)
 * ⚠️ NO usar en producción - expone información sensible
 */
const requestBodyLogger = (req, res, next) => {
    if (process.env.NODE_ENV === 'development' && req.body && Object.keys(req.body).length > 0) {
        // Sanitizar datos sensibles
        const sanitizedBody = { ...req.body };
        
        // Lista de campos a ocultar
        const sensitiveFields = ['password', 'token', 'refreshToken', 'accessToken', 'secret'];
        
        sensitiveFields.forEach(field => {
            if (sanitizedBody[field]) {
                sanitizedBody[field] = '***HIDDEN***';
            }
        });
        
        logger.debug('📦 Request Body', {
            method: req.method,
            path: req.path,
            body: sanitizedBody
        });
    }
    
    next();
};

/**
 * Middleware para registrar queries complejas
 */
const requestQueryLogger = (req, res, next) => {
    if (process.env.NODE_ENV === 'development' && req.query && Object.keys(req.query).length > 0) {
        logger.debug('🔍 Request Query', {
            method: req.method,
            path: req.path,
            query: req.query
        });
    }
    
    next();
};

/**
 * Middleware para registrar uploads de archivos
 */
const requestFileLogger = (req, res, next) => {
    if (req.files || req.file) {
        const files = req.files || [req.file];
        const fileInfo = Array.isArray(files) 
            ? files.map(f => ({ name: f.originalname, size: f.size, mimetype: f.mimetype }))
            : Object.keys(files).map(key => ({
                field: key,
                name: files[key].originalname,
                size: files[key].size,
                mimetype: files[key].mimetype
            }));
        
        logger.info('📁 Archivos recibidos', {
            method: req.method,
            path: req.path,
            user: req.user?.username,
            files: fileInfo
        });
    }
    
    next();
};

/**
 * Middleware para registrar requests lentos
 * (más de 3 segundos)
 */
const slowRequestLogger = (threshold = 3000) => {
    return (req, res, next) => {
        const startTime = Date.now();
        
        onFinished(res, () => {
            const duration = Date.now() - startTime;
            
            if (duration > threshold) {
                logger.warn('🐌 Request lento detectado', {
                    method: req.method,
                    url: req.originalUrl,
                    duration: `${duration}ms`,
                    threshold: `${threshold}ms`,
                    user: req.user?.username,
                    statusCode: res.statusCode
                });
            }
        });
        
        next();
    };
};

/**
 * Middleware para registrar endpoints deprecados
 * (ya existe en deprecation.js, pero aquí para completitud)
 */
const deprecatedEndpointLogger = (req, res, next) => {
    const deprecatedHeader = res.get('X-Deprecated');
    
    if (deprecatedHeader === 'true') {
        logger.warn('⚠️ Endpoint deprecado usado', {
            method: req.method,
            url: req.originalUrl,
            newEndpoint: res.get('X-New-Endpoint'),
            removeVersion: res.get('X-Remove-Version'),
            user: req.user?.username,
            ip: req.ip
        });
    }
    
    next();
};

module.exports = {
    requestLogger,
    requestBodyLogger,
    requestQueryLogger,
    requestFileLogger,
    slowRequestLogger,
    deprecatedEndpointLogger
};

