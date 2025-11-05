const CreateUserCommand = require('../../core/services/features/user/command/createUserCommand/createUserCommand');
const DeleteUserCommand = require('../../core/services/features/user/command/deleteUserCommand/deleteUserCommand');
const UpdateUserCommand = require('../../core/services/features/user/command/updateUserCommand/updateUserCommand');
const ChangePasswordCommand = require('../../core/services/features/user/command/changePasswordCommand/changePasswordCommand');
const GetAuthenticatedUserQuery = require('../../core/services/features/user/queries/getAuthenticatedUserQuery/getAuthenticatedUserQuery');
const GetUserByIdQuery = require('../../core/services/features/user/queries/getUserByIdQuery/getUserByIdQuery');
const GetUserByUsernameQuery = require('../../core/services/features/user/queries/getUserByUsernameQuery/getUserByUsernameQuery');
const GetAllUsersQuery = require('../../core/services/features/user/queries/getAllUsersQuery/getAllUsersQuery');
const UserAlreadyExistsError = require('../../core/errors/userAlreadyExistsError');
const UserNotFoundError = require('../../core/errors/userNotFoundError');
const logger = require('../../core/utils/logger');
const auditService = require('../../core/services/auditService');
const { createError, ERROR_MESSAGES } = require('../../shared/utils/errorMessages');

class UserController {
    constructor(
        createUserHandler,
        updateUserHandler,
        deleteUserHandler,
        getAuthenticatedUserHandler,
        getUserByIdHandler,
        getUserByUsernameHandler,
        getAllUsersHandler,
        getUserStatsHandler,
        changePasswordHandler,
        realtimeEvents = null // ← NUEVO: Para emitir eventos en tiempo real
    ) {
        this.createUserHandler = createUserHandler;
        this.getAuthenticatedUserHandler = getAuthenticatedUserHandler;
        this.deleteUserHandler = deleteUserHandler;
        this.updateUserHandler = updateUserHandler;
        this.getUserByIdHandler = getUserByIdHandler;
        this.getUserByUsernameHandler = getUserByUsernameHandler;
        this.getAllUsersHandler = getAllUsersHandler;
        this.getUserStatsHandler = getUserStatsHandler;
        this.changePasswordHandler = changePasswordHandler;
        this.realtimeEvents = realtimeEvents; // ← NUEVO
    }

    async registerUser(req, res) {
        const { id, username } = req.body;

        try {
            const command = new CreateUserCommand(req.body);
            const user = await this.createUserHandler.handle(command);
            logger.info('Usuario creado exitosamente', { userId: id, username });
            
            // 📋 AUDITORÍA: Usuario creado
            await auditService.log({
                userId: req.user?.id || user._id,
                userEmail: req.user?.email || user.email,
                userName: req.user?.username || user.username,
                action: 'USER_CREATED',
                module: 'USERS',
                description: `Usuario "${user.username}" creado exitosamente`,
                resourceId: user._id,
                newData: {
                    username: user.username,
                    email: user.email,
                    name: user.name,
                    lastName: user.lastName,
                    role: user.role,
                    permissions: user.permissions
                },
                ip: req.ip || req.connection?.remoteAddress,
                userAgent: req.get('user-agent'),
                method: req.method,
                endpoint: req.path,
                success: true
            });
            
            // Emitir evento de WebSocket
            if (this.realtimeEvents) {
                this.realtimeEvents.emitUserCreated(user);
                this.realtimeEvents.emitUserStatsUpdated();
            }
            
            res.status(201).json({ message: 'Usuario registrado exitosamente', user });
        } catch (error) {
            logger.error('Error al crear usuario', { error: error.message, userId: id, username });

            // 📋 AUDITORÍA: Error al crear usuario
            await auditService.log({
                userId: req.user?.id,
                userEmail: req.user?.email,
                userName: req.user?.username,
                action: 'USER_CREATED',
                module: 'USERS',
                description: `Error al crear usuario "${username}"`,
                resourceId: null,
                newData: { username, email: req.body.email },
                ip: req.ip || req.connection?.remoteAddress,
                userAgent: req.get('user-agent'),
                method: req.method,
                endpoint: req.path,
                success: false,
                errorMessage: error.message
            });

            if (error instanceof UserAlreadyExistsError) {
                const errorMessage = this.getUserAlreadyExistsMessage(error);
                res.status(400).json({ error: errorMessage });
            } else {
                this.handleUnexpectedError(error, res);
            }
        }
    }

    async getAuthenticatedUser(req, res) {
        try {
            const userId = req.user.id;
            const query = new GetAuthenticatedUserQuery(userId);
            const user = await this.getAuthenticatedUserHandler.handle(query);
            res.status(200).json(user);
        } catch (error) {
            logger.error('Error al obtener el usuario autenticado', { error: error.message, userId: req.user.id });
            res.status(401).json({ message: 'No autorizado' });
        }
    }

    async getAllUsers(req, res) {
        try {
            // Extraer parámetros de la petición
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const role = req.query.role;
            const isActive = req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined;
            const searchTerm = req.query.searchTerm;

            // Crear query con filtros (CQRS completo)
            const filters = {
                page,
                limit,
                role,
                isActive,
                searchTerm
            };

            const query = new GetAllUsersQuery(limit, null, filters);
            const result = await this.getAllUsersHandler.handle(query);

            // El handler ya retorna los datos con paginación aplicada
            res.status(200).json({
                data: result.users,
                total: result.total,
                page: result.page,
                limit: result.limit
            });
        } catch (error) {
            logger.error('Error al obtener todos los usuarios', { error: error.message });
            this.handleUnexpectedError(error, res);
        }
    }

    async getUserById(req, res) {
        try {
            const userId = req.params.id;
            const query = new GetUserByIdQuery(userId);
            const user = await this.getUserByIdHandler.handle(query);
            res.status(200).json(user);
        } catch (error) {
            logger.error('Error al obtener usuario por ID', { error: error.message, userId: req.params.id });

            if (error instanceof UserNotFoundError) {
                res.status(404).json({
                    error: {
                        message: 'El usuario no fue encontrado',
                        type: 'userNotFound',
                    },
                });
            } else {
                this.handleUnexpectedError(error, res);
            }
        }
    }

    async getUserByUsername(req, res) {
        try {
            const { username } = req.params;
            const query = new GetUserByUsernameQuery(username);
            const user = await this.getUserByUsernameHandler.handle(query);
            res.status(200).json(user);
        } catch (error) {
            logger.error('Error al obtener usuario por username', { error: error.message, username: req.params.username });

            if (error instanceof UserNotFoundError) {
                res.status(404).json({
                    error: {
                        message: 'El usuario no fue encontrado',
                        type: 'userNotFound',
                    },
                });
            } else {
                this.handleUnexpectedError(error, res);
            }
        }
    }

    async updateUser(req, res) {
        const userId = req.params.id;
        const updateData = req.body;

        try {
            // Obtener datos anteriores para auditoría
            const oldUserQuery = new GetUserByIdQuery(userId);
            const oldUser = await this.getUserByIdHandler.handle(oldUserQuery);

            const command = new UpdateUserCommand(userId, updateData);
            const updatedUser = await this.updateUserHandler.handle(command);

            logger.info('Usuario actualizado exitosamente', { userId });
            
            // 📋 AUDITORÍA: Determinar tipo de cambio
            const permissionsChanged = JSON.stringify(oldUser.permissions) !== JSON.stringify(updatedUser.permissions);
            const action = permissionsChanged ? 'USER_PERMISSIONS_CHANGED' : 'USER_UPDATED';
            
            await auditService.log({
                userId: req.user.id,
                userEmail: req.user.email,
                userName: req.user.username,
                action,
                module: 'USERS',
                description: permissionsChanged 
                    ? `Permisos del usuario "${updatedUser.username}" modificados`
                    : `Usuario "${updatedUser.username}" actualizado`,
                resourceId: userId,
                oldData: {
                    email: oldUser.email,
                    name: oldUser.name,
                    lastName: oldUser.lastName,
                    role: oldUser.role,
                    permissions: oldUser.permissions
                },
                newData: {
                    email: updatedUser.email,
                    name: updatedUser.name,
                    lastName: updatedUser.lastName,
                    role: updatedUser.role,
                    permissions: updatedUser.permissions
                },
                ip: req.ip || req.connection?.remoteAddress,
                userAgent: req.get('user-agent'),
                success: true
            });
            
            // Emitir evento de WebSocket
            if (this.realtimeEvents) {
                this.realtimeEvents.emitUserUpdated(updatedUser);
                this.realtimeEvents.emitUserStatsUpdated();
            }
            
            res.status(200).json({ message: 'Usuario actualizado exitosamente', user: updatedUser });
        } catch (error) {
            logger.error('Error al actualizar usuario', { error: error.message, userId });

            // 📋 AUDITORÍA: Error
            await auditService.log({
                userId: req.user.id,
                userEmail: req.user.email,
                userName: req.user.username,
                action: 'USER_UPDATED',
                module: 'USERS',
                description: `Error al actualizar usuario "${userId}"`,
                resourceId: userId,
                newData: updateData,
                ip: req.ip || req.connection?.remoteAddress,
                userAgent: req.get('user-agent'),
                success: false,
                errorMessage: error.message
            });

            if (error instanceof UserNotFoundError) {
                const errorResponse = createError('USER', 'NOT_FOUND', error.message, 'ERR_USER_001');
                res.status(404).json(errorResponse);
            } else {
                this.handleUnexpectedError(error, res);
            }
        }
    }

    async deleteUser(req, res) {
        const userId = req.params.id;
        try {
            // Obtener datos del usuario antes de eliminar
            const userQuery = new GetUserByIdQuery(userId);
            const user = await this.getUserByIdHandler.handle(userQuery);

            const command = new DeleteUserCommand(userId);
            await this.deleteUserHandler.handle(command);
            logger.info('Usuario eliminado exitosamente', { userId });
            
            // 📋 AUDITORÍA: Usuario eliminado
            await auditService.log({
                userId: req.user.id,
                userEmail: req.user.email,
                userName: req.user.username,
                action: 'USER_DELETED',
                module: 'USERS',
                description: `Usuario "${user.username}" eliminado`,
                resourceId: userId,
                oldData: {
                    username: user.username,
                    email: user.email,
                    name: user.name,
                    lastName: user.lastName,
                    role: user.role
                },
                ip: req.ip || req.connection?.remoteAddress,
                userAgent: req.get('user-agent'),
                success: true
            });
            
            // Emitir evento de WebSocket
            if (this.realtimeEvents) {
                this.realtimeEvents.emitUserDeleted(userId);
                this.realtimeEvents.emitUserStatsUpdated();
            }
            
            res.status(204).send();
        } catch (error) {
            logger.error('Error al eliminar el usuario', { error: error.message, userId });

            // 📋 AUDITORÍA: Error
            await auditService.log({
                userId: req.user.id,
                userEmail: req.user.email,
                userName: req.user.username,
                action: 'USER_DELETED',
                module: 'USERS',
                description: `Error al eliminar usuario "${userId}"`,
                resourceId: userId,
                ip: req.ip || req.connection?.remoteAddress,
                userAgent: req.get('user-agent'),
                success: false,
                errorMessage: error.message
            });

            if (error instanceof UserNotFoundError) {
                const errorResponse = createError('USER', 'NOT_FOUND', error.message, 'ERR_USER_001');
                res.status(404).json(errorResponse);
            } else {
                this.handleUnexpectedError(error, res);
            }
        }
    }

    async getUserStats(req, res) {
        try {
            const query = new (require('../../core/services/features/user/queries/getUserStatsQuery/getUserStatsQuery'))();
            const stats = await this.getUserStatsHandler.handle(query);
            
            logger.info('Estadísticas de usuarios obtenidas exitosamente');
            res.status(200).json({
                message: 'Estadísticas obtenidas exitosamente',
                data: stats
            });
        } catch (error) {
            logger.error('Error al obtener estadísticas de usuarios', { error: error.message });
            this.handleUnexpectedError(error, res);
        }
    }

    async toggleUserStatus(req, res) {
        const { id } = req.params;

        try {
            const command = new (require('../../core/services/features/user/command/toggleUserStatusCommand/toggleUserStatusCommand'))(id);
            const toggleHandler = new (require('../../core/services/features/user/command/toggleUserStatusCommand/toggleUserStatusHandler'))(this.updateUserHandler.userRepository);
            const user = await toggleHandler.handle(command);
            
            logger.info('Estado de usuario cambiado exitosamente', { userId: id, isActive: user.isActive });
            
            // 📋 AUDITORÍA: Usuario activado/desactivado
            const action = user.isActive ? 'USER_ACTIVATED' : 'USER_DEACTIVATED';
            await auditService.log({
                userId: req.user.id,
                userEmail: req.user.email,
                userName: req.user.username,
                action,
                module: 'USERS',
                description: `Usuario "${user.username}" ${user.isActive ? 'activado' : 'desactivado'}`,
                resourceId: id,
                newData: { isActive: user.isActive },
                ip: req.ip || req.connection?.remoteAddress,
                userAgent: req.get('user-agent'),
                success: true
            });
            
            // Emitir evento de WebSocket
            if (this.realtimeEvents) {
                this.realtimeEvents.emitUserStatusChanged(user);
                this.realtimeEvents.emitUserStatsUpdated();
            }
            
            res.status(200).json({
                message: 'Estado de usuario actualizado exitosamente',
                data: user
            });
        } catch (error) {
            logger.error('Error al cambiar estado de usuario', { error: error.message, userId: id });

            // 📋 AUDITORÍA: Error
            await auditService.log({
                userId: req.user.id,
                userEmail: req.user.email,
                userName: req.user.username,
                action: 'USER_STATUS_CHANGED',
                module: 'USERS',
                description: `Error al cambiar estado del usuario "${id}"`,
                resourceId: id,
                ip: req.ip || req.connection?.remoteAddress,
                userAgent: req.get('user-agent'),
                success: false,
                errorMessage: error.message
            });

            if (error instanceof UserNotFoundError) {
                const errorResponse = createError('USER', 'NOT_FOUND', error.message, 'ERR_USER_001');
                res.status(404).json(errorResponse);
            } else {
                this.handleUnexpectedError(error, res);
            }
        }
    }

    async changePassword(req, res) {
        const { id } = req.params;
        const { currentPassword, newPassword } = req.body;

        try {
            logger.info(`🔐 Solicitud de cambio de contraseña para usuario: ${id}`);

            // Validar que se proporcionaron ambas contraseñas
            if (!currentPassword || !newPassword) {
                return res.status(400).json({
                    error: {
                        message: 'Se requieren la contraseña actual y la nueva contraseña',
                        type: 'validationError'
                    }
                });
            }

            // Validar longitud mínima de la nueva contraseña
            if (newPassword.length < 6) {
                return res.status(400).json({
                    error: {
                        message: 'La nueva contraseña debe tener al menos 6 caracteres',
                        type: 'validationError'
                    }
                });
            }

            // Obtener usuario para auditoría
            const userQuery = new GetUserByIdQuery(id);
            const user = await this.getUserByIdHandler.handle(userQuery);

            const command = new ChangePasswordCommand(id, currentPassword, newPassword);
            const result = await this.changePasswordHandler.handle(command);

            logger.info(`✅ Contraseña cambiada exitosamente para usuario: ${id}`);
            
            // 📋 AUDITORÍA: Cambio de contraseña
            await auditService.log({
                userId: req.user.id,
                userEmail: req.user.email,
                userName: req.user.username,
                action: 'USER_PASSWORD_CHANGED',
                module: 'USERS',
                description: `Contraseña del usuario "${user.username}" actualizada`,
                resourceId: id,
                ip: req.ip || req.connection?.remoteAddress,
                userAgent: req.get('user-agent'),
                success: true
            });

            res.status(200).json({
                message: result.message,
                data: result
            });
        } catch (error) {
            logger.error(`❌ Error al cambiar contraseña: ${error.message}`);
            
            // 📋 AUDITORÍA: Error al cambiar contraseña
            await auditService.log({
                userId: req.user.id,
                userEmail: req.user.email,
                userName: req.user.username,
                action: 'USER_PASSWORD_CHANGED',
                module: 'USERS',
                description: `Error al cambiar contraseña del usuario "${id}"`,
                resourceId: id,
                ip: req.ip || req.connection?.remoteAddress,
                userAgent: req.get('user-agent'),
                success: false,
                errorMessage: error.message
            });
            
            if (error.message === 'Usuario no encontrado') {
                const errorResponse = createError('USER', 'NOT_FOUND', error.message, 'ERR_USER_001');
                return res.status(404).json(errorResponse);
            }

            if (error.message === 'Contraseña actual incorrecta') {
                const errorResponse = createError('USER', 'CURRENT_PASSWORD_INCORRECT', error.message, 'ERR_USER_006');
                return res.status(401).json(errorResponse);
            }

            if (error.message === 'La nueva contraseña debe ser diferente a la actual') {
                const errorResponse = createError('USER', 'PASSWORD_MISMATCH', error.message, 'ERR_USER_007');
                return res.status(400).json(errorResponse);
            }

            this.handleUnexpectedError(error, res);
        }
    }

    getUserAlreadyExistsMessage(error) {
        let errorMessage = '';
        let errorType = '';

        if (error.field === 'username') {
            errorMessage = 'El nombre de usuario ya está en uso';
            errorType = 'usernameConflict';
        } else if (error.field === 'email') {
            errorMessage = 'El correo electrónico ya está en uso';
            errorType = 'emailConflict';
        }

        return { message: errorMessage, type: errorType };
    }

    handleUnexpectedError(error, res) {
        const isDev = process.env.NODE_ENV !== 'production';

        logger.error('Error inesperado al procesar la solicitud', {
            error: error.message,
            stack: error.stack,
        });

        res.status(500).json({
            error: {
                message: 'Ocurrió un error al procesar la solicitud',
                type: 'internalServerError',
                ...(isDev && { details: error.message }),
            },
        });
    }
}

module.exports = UserController;
