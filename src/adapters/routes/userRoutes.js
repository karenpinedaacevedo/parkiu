const express = require("express");
const { authMiddleware } = require('../middlewares/auth/authMiddleware');
const UserController = require("../controllers/userController");
const UserRepository = require("../../infrastructure/repositories/userRepository");
const requirePermission = require('../middlewares/auth/requirePermission');
const { PERMISSIONS } = require('../../config/permissions');
const { validateUserRegister, validateUserUpdate, validateUserDelete, validateGetUserId, validateGetUserUsername } = require('../middlewares/user/userMiddleware');
const { deprecationMiddleware } = require('../middlewares/deprecation');

const CreateUserHandler = require("../../core/services/features/user/command/createUserCommand/createUserHandler");
const UpdateUserHandler = require("../../core/services/features/user/command/updateUserCommand/updateUserHandler");
const DeleteUserHandler = require("../../core/services/features/user/command/deleteUserCommand/deleteUserHandler");
const ChangePasswordHandler = require("../../core/services/features/user/command/changePasswordCommand/changePasswordHandler");

const GetAuthenticatedUserHandler = require("../../core/services/features/user/queries/getAuthenticatedUserQuery/getAuthenticatedUserHandler");
const GetUserByIdHandler = require("../../core/services/features/user/queries/getUserByIdQuery/getUserByIdHandler");
const GetUserByUsernameHandler = require("../../core/services/features/user/queries/getUserByUsernameQuery/getUserByUsernameHandler");
const GetAllUsersHandler = require("../../core/services/features/user/queries/getAllUsersQuery/getAllUsersHandler");
const GetUserStatsHandler = require("../../core/services/features/user/queries/getUserStatsQuery/getUserStatsHandler");

module.exports = ({ authService, tokenBlacklist, io }) => {
    const router = express.Router();

    const userRepository = new UserRepository();

    const createUserHandler = new CreateUserHandler(userRepository);
    const updateUserHandler = new UpdateUserHandler(userRepository);
    const deleteUserHandler = new DeleteUserHandler(userRepository);
    const changePasswordHandler = new ChangePasswordHandler(userRepository);
    const getAuthenticatedUserHandler = new GetAuthenticatedUserHandler(userRepository);
    const getUserByIdHandler = new GetUserByIdHandler(userRepository);
    const getUserByUsernameHandler = new GetUserByUsernameHandler(userRepository);
    const getAllUsersHandler = new GetAllUsersHandler(userRepository);
    const getUserStatsHandler = new GetUserStatsHandler(userRepository);

    // Crear instancia de RealtimeEvents
    const RealtimeEvents = require('../../infrastructure/websocket/realtimeEvents');
    const realtimeEvents = new RealtimeEvents(io);

    const userController = new UserController(
        createUserHandler,
        updateUserHandler,
        deleteUserHandler,
        getAuthenticatedUserHandler,
        getUserByIdHandler,
        getUserByUsernameHandler,
        getAllUsersHandler,
        getUserStatsHandler,
        changePasswordHandler,
        realtimeEvents // ← NUEVO: Pasamos realtimeEvents para WebSocket
    );

    // ============================================
    // CRUD DE USUARIOS
    // ============================================

    // ✅ NUEVO: Crear usuario (endpoint correcto)
    router.post('/users', authMiddleware(authService, tokenBlacklist), requirePermission(PERMISSIONS.CAN_CREATE_USERS), validateUserRegister, (req, res) => userController.registerUser(req, res));

    // ⚠️ DEPRECATED: Mantener temporalmente para backward compatibility
    router.post('/auth/register', 
        deprecationMiddleware('POST /api/users', '3.0.0', 'La creación de usuarios se movió a /api/users'),
        authMiddleware(authService, tokenBlacklist), 
        requirePermission(PERMISSIONS.CAN_CREATE_USERS), 
        validateUserRegister, 
        (req, res) => userController.registerUser(req, res)
    );
    
    // ⚠️ TEST ONLY: Ruta temporal para crear un usuario de prueba sin autenticación
    router.post('/auth/register-test-user', validateUserRegister, (req, res) => userController.registerUser(req, res));

    // Listar todos los usuarios
    router.get('/users', authMiddleware(authService, tokenBlacklist), requirePermission(PERMISSIONS.CAN_VIEW_USERS), (req, res) => userController.getAllUsers(req, res));

    // Obtener estadísticas de usuarios
    router.get('/users/stats', authMiddleware(authService, tokenBlacklist), requirePermission(PERMISSIONS.CAN_VIEW_USERS), (req, res) => userController.getUserStats(req, res));

    // Obtener usuario por ID
    router.get('/user/:id', authMiddleware(authService, tokenBlacklist), requirePermission(PERMISSIONS.CAN_VIEW_USERS), validateGetUserId, (req, res) => userController.getUserById(req, res));

    // Obtener usuario por username (⚠️ Legacy - no usado)
    router.get('/user/username/:username', authMiddleware(authService, tokenBlacklist), requirePermission(PERMISSIONS.CAN_VIEW_USERS), validateGetUserUsername, (req, res) => userController.getUserByUsername(req, res));

    // Actualizar usuario
    router.put('/user/:id', authMiddleware(authService, tokenBlacklist), requirePermission(PERMISSIONS.CAN_UPDATE_USERS), validateUserUpdate, (req, res) => userController.updateUser(req, res));

    // Activar/Desactivar usuario
    router.patch('/user/:id/toggle-status', authMiddleware(authService, tokenBlacklist), requirePermission(PERMISSIONS.CAN_UPDATE_USERS), validateGetUserId, (req, res) => userController.toggleUserStatus(req, res));

    // Cambiar contraseña
    router.patch('/user/:id/change-password', authMiddleware(authService, tokenBlacklist), (req, res) => userController.changePassword(req, res));

    // Eliminar usuario
    router.delete('/user/:id', authMiddleware(authService, tokenBlacklist), requirePermission(PERMISSIONS.CAN_DELETE_USERS), validateUserDelete, (req, res) => userController.deleteUser(req, res));

    // ============================================
    // AUTENTICACIÓN (gestión de sesión)
    // ============================================

    // Obtener usuario autenticado actual
    router.get('/auth/me', authMiddleware(authService, tokenBlacklist), (req, res) => userController.getAuthenticatedUser(req, res));

    return router;
};
