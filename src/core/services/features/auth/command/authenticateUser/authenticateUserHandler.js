const UserMapper = require('../../../../mapping/userMapper');
const logger = require('../../../../../utils/logger');

class AuthenticateUserHandler {
    constructor(authService) {
        this.authService = authService;
    }

    async handle(command) {
        const { user, token } = await this.authService.authenticate({
            username: command.username,
            password: command.password
        });

        logger.info('🔍 DEBUG - User from authService', {
            hasId: !!user.id,
            has_id: !!user._id,
            username: user.username,
            email: user.email,
            role: user.role
        });

        // Convertir documento de MongoDB a modelo de dominio primero
        const userDomain = UserMapper.toDomain(user);
        
        logger.info('🔍 DEBUG - UserDomain after mapper', {
            id: userDomain.id,
            username: userDomain.username,
            email: userDomain.email,
            role: userDomain.role
        });
        
        // Incluir detalles del rol (roleName) en el login
        const userClient = await UserMapper.toClient(userDomain, true);
        
        logger.info('🔍 DEBUG - UserClient final', { userClient: JSON.stringify(userClient) });
        
        return { userClient, token };
    }
}

module.exports = AuthenticateUserHandler;