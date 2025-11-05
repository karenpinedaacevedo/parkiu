const VerifyTokenCommand = require('../../../core/services/features/auth/command/verifyToken/verifyTokenCommand');
const VerifyTokenHandler = require('../../../core/services/features/auth/command/verifyToken/verifyTokenHandler');
const permissionCacheService = require('../../../core/services/permissionCacheService');
const logger = require('../../../core/utils/logger');

const authMiddleware = (authService, tokenBlacklist) => {
    const verifyTokenHandler = new VerifyTokenHandler(authService);

    return async (req, res, next) => {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(400).json({ message: 'Authorization header missing or malformed' });
        }

        const token = authHeader.split(' ')[1];
        if (tokenBlacklist.has(token)) {
            return res.status(401).json({ message: 'Token has been revoked' });
        }

        try {
            const query = new VerifyTokenCommand(token);
            const decodedToken = await verifyTokenHandler.handle(query);
            
            // 🔥 NUEVO: Obtener permisos frescos desde BD (usando cache)
            try {
                // Si el token tiene role, usarlo. Si no, buscar usuario por ID.
                let freshPermissions;
                
                if (decodedToken.role) {
                    // Token nuevo con role
                    freshPermissions = await permissionCacheService.getUserPermissions(
                        decodedToken.role.toUpperCase(),
                        decodedToken.customPermissions || [],
                        decodedToken.deniedPermissions || []
                    );
                } else {
                    // Token viejo sin role - buscar usuario por ID
                    const User = require('../../../infrastructure/database/models/User');
                    const user = await User.findById(decodedToken.id).select('roleCode permissions deniedPermissions').lean();
                    
                    if (user && user.roleCode) {
                        freshPermissions = await permissionCacheService.getUserPermissions(
                            user.roleCode.toUpperCase(),
                            user.permissions || [],
                            user.deniedPermissions || []
                        );
                        // Actualizar el role en el token decodificado
                        decodedToken.role = user.roleCode;
                    } else {
                        // Fallback: usar permisos del token
                        freshPermissions = decodedToken.permissions || [];
                    }
                }
                
                // Sobrescribir permisos del token con los permisos frescos
                decodedToken.permissions = freshPermissions;
                
                logger.debug('✅ Permisos actualizados en tiempo real', {
                    userId: decodedToken.id,
                    role: decodedToken.role,
                    permissionsCount: freshPermissions.length
                });
            } catch (permError) {
                // Si falla la consulta, usar permisos del token (fallback)
                logger.warn('⚠️ No se pudieron obtener permisos frescos, usando permisos del token', {
                    userId: decodedToken.id,
                    error: permError.message
                });
            }
            
            req.user = decodedToken;
            next();
        } catch (error) {
            logger.error('Error en middleware de autenticación', { error });
            return res.status(401).json({ message: 'Invalid token or token expired' });
        }
    };
};

module.exports = { authMiddleware };

