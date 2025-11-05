/**
 * @swagger
 * tags:
 *   - name: Users - CRUD
 *     description: Gestión completa de usuarios
 *   - name: Users - Auth
 *     description: Endpoints relacionados con autenticación
 *   - name: Users - Deprecated
 *     description: Endpoints legacy (deprecados en v3.0.0)
 */

/**
 * SCHEMAS DE USUARIOS
 */
const userSchemas = {
  UserWithPermissions: {
    type: 'object',
    properties: {
      id: { type: 'string', example: '507f1f77bcf86cd799439011' },
      username: { type: 'string', example: 'jdoe' },
      email: { type: 'string', format: 'email', example: 'jdoe@parkiu.com' },
      name: { type: 'string', example: 'John' },
      lastName: { type: 'string', example: 'Doe' },
      role: { type: 'string', example: 'ADMIN' },
      roleName: { type: 'string', example: 'Administrador', description: 'Nombre legible del rol' },
      permissions: {
        type: 'array',
        items: { type: 'string' },
        example: ['CAN_VIEW_USERS', 'CAN_CREATE_USERS', 'CAN_UPDATE_USERS'],
        description: 'Lista de permisos del usuario'
      },
      isActive: { type: 'boolean', example: true },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' }
    }
  },

  CreateUserRequest: {
    type: 'object',
    required: ['username', 'email', 'password', 'name', 'lastName', 'role'],
    properties: {
      username: {
        type: 'string',
        minLength: 3,
        maxLength: 50,
        description: 'Nombre de usuario único',
        example: 'jdoe'
      },
      email: {
        type: 'string',
        format: 'email',
        description: 'Email único del usuario',
        example: 'jdoe@parkiu.com'
      },
      password: {
        type: 'string',
        minLength: 8,
        description: 'Contraseña (mínimo 8 caracteres)',
        example: 'SecurePass123!'
      },
      name: {
        type: 'string',
        minLength: 2,
        maxLength: 50,
        description: 'Nombre',
        example: 'John'
      },
      lastName: {
        type: 'string',
        minLength: 2,
        maxLength: 50,
        description: 'Apellido',
        example: 'Doe'
      },
      role: {
        type: 'string',
        description: 'Código del rol',
        example: 'OPERATOR'
      }
    }
  },

  UpdateUserRequest: {
    type: 'object',
    properties: {
      username: { type: 'string', example: 'jdoe_updated' },
      email: { type: 'string', format: 'email', example: 'jdoe_new@parkiu.com' },
      name: { type: 'string', example: 'John Updated' },
      lastName: { type: 'string', example: 'Doe Updated' },
      role: { type: 'string', example: 'MANAGER' },
      isActive: { type: 'boolean', example: true }
    }
  },

  ChangePasswordRequest: {
    type: 'object',
    required: ['currentPassword', 'newPassword'],
    properties: {
      currentPassword: {
        type: 'string',
        description: 'Contraseña actual',
        example: 'OldPass123!'
      },
      newPassword: {
        type: 'string',
        minLength: 8,
        description: 'Nueva contraseña (mínimo 8 caracteres)',
        example: 'NewSecurePass123!'
      }
    }
  },

  UserStats: {
    type: 'object',
    properties: {
      total: { type: 'number', description: 'Total de usuarios', example: 50 },
      active: { type: 'number', description: 'Usuarios activos', example: 45 },
      inactive: { type: 'number', description: 'Usuarios inactivos', example: 5 },
      byRole: {
        type: 'object',
        properties: {
          ADMIN: { type: 'number', example: 3 },
          MANAGER: { type: 'number', example: 10 },
          OPERATOR: { type: 'number', example: 37 }
        },
        description: 'Distribución por rol'
      },
      recentlyCreated: {
        type: 'number',
        description: 'Usuarios creados en los últimos 7 días',
        example: 5
      },
      recentlyActive: {
        type: 'number',
        description: 'Usuarios activos en las últimas 24 horas',
        example: 30
      }
    }
  }
};

/**
 * @swagger
 * /api/users:
 *   post:
 *     summary: Crear nuevo usuario
 *     description: |
 *       Crea un nuevo usuario en el sistema.
 *       
 *       **Permisos requeridos:**
 *       - CAN_CREATE_USERS
 *       
 *       **Validaciones:**
 *       - Email único en el sistema
 *       - Username único
 *       - Rol debe existir
 *       - Password mínimo 8 caracteres
 *       
 *       **Auditoría:** Se registra en el log de auditoría.
 *       
 *       **Realtime:** Emite evento userCreated vía WebSocket.
 *       
 *       **CQRS:**
 *       - Command: CreateUserCommand
 *       - Handler: CreateUserHandler
 *       
 *       **Reemplaza a:** POST /api/auth/register (deprecado)
 *     tags:
 *       - Users - CRUD
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateUserRequest'
 *           examples:
 *             adminUser:
 *               summary: Usuario Administrador
 *               value:
 *                 username: 'admin_user'
 *                 email: 'admin@parkiu.com'
 *                 password: 'AdminSecure123!'
 *                 name: 'Admin'
 *                 lastName: 'Sistema'
 *                 role: 'ADMIN'
 *             operatorUser:
 *               summary: Usuario Operador
 *               value:
 *                 username: 'operator1'
 *                 email: 'operator@parkiu.com'
 *                 password: 'OperatorPass123!'
 *                 name: 'Juan'
 *                 lastName: 'Operador'
 *                 role: 'OPERATOR'
 *     responses:
 *       201:
 *         description: Usuario creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message: { type: 'string', example: 'Usuario creado exitosamente' }
 *                 data:
 *                   $ref: '#/components/schemas/UserWithPermissions'
 *       400:
 *         description: Datos inválidos o email/username duplicado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 *   get:
 *     summary: Obtener todos los usuarios
 *     description: |
 *       Obtiene lista paginada de usuarios con filtros.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_USERS
 *       
 *       **Filtros disponibles:**
 *       - role: Filtrar por rol
 *       - isActive: Filtrar por estado
 *       - search: Búsqueda en nombre, apellido, username, email
 *       - page/limit: Paginación
 *       
 *       **CQRS:**
 *       - Query: GetAllUsersQuery
 *       - Handler: GetAllUsersHandler
 *     tags:
 *       - Users - CRUD
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: number
 *         description: Número de página
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: number
 *         description: Usuarios por página
 *         example: 10
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *         description: Filtrar por rol
 *         example: 'OPERATOR'
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Filtrar por estado
 *         example: true
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Búsqueda en múltiples campos
 *         example: 'Juan'
 *     responses:
 *       200:
 *         description: Lista de usuarios
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 users:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/UserWithPermissions'
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page: { type: 'number', example: 1 }
 *                     limit: { type: 'number', example: 10 }
 *                     total: { type: 'number', example: 50 }
 *                     totalPages: { type: 'number', example: 5 }
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/users/stats:
 *   get:
 *     summary: Obtener estadísticas de usuarios
 *     description: |
 *       Obtiene estadísticas generales sobre usuarios del sistema.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_USERS
 *       
 *       **Incluye:**
 *       - Total de usuarios (activos/inactivos)
 *       - Distribución por rol
 *       - Usuarios creados recientemente
 *       - Usuarios activos recientemente
 *       
 *       **CQRS:**
 *       - Query: GetUserStatsQuery
 *       - Handler: GetUserStatsHandler
 *     tags:
 *       - Users - CRUD
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Estadísticas de usuarios
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   $ref: '#/components/schemas/UserStats'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/user/{id}:
 *   get:
 *     summary: Obtener usuario por ID
 *     description: |
 *       Obtiene información detallada de un usuario específico.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_USERS
 *       
 *       **Incluye:**
 *       - Información completa del usuario
 *       - Rol con nombre legible
 *       - Lista de permisos
 *       
 *       **CQRS:**
 *       - Query: GetUserByIdQuery
 *       - Handler: GetUserByIdHandler
 *     tags:
 *       - Users - CRUD
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del usuario
 *         example: '507f1f77bcf86cd799439011'
 *     responses:
 *       200:
 *         description: Información del usuario
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   $ref: '#/components/schemas/UserWithPermissions'
 *       404:
 *         description: Usuario no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 *   put:
 *     summary: Actualizar usuario
 *     description: |
 *       Actualiza la información de un usuario existente.
 *       
 *       **Permisos requeridos:**
 *       - CAN_UPDATE_USERS
 *       
 *       **Validaciones:**
 *       - Email debe ser único si se cambia
 *       - Username debe ser único si se cambia
 *       - Rol debe existir si se cambia
 *       
 *       **Auditoría:** Se registra en el log de auditoría.
 *       
 *       **Realtime:** Emite evento userUpdated vía WebSocket.
 *       
 *       **CQRS:**
 *       - Command: UpdateUserCommand
 *       - Handler: UpdateUserHandler
 *     tags:
 *       - Users - CRUD
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del usuario
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateUserRequest'
 *     responses:
 *       200:
 *         description: Usuario actualizado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message: { type: 'string', example: 'Usuario actualizado exitosamente' }
 *                 data:
 *                   $ref: '#/components/schemas/UserWithPermissions'
 *       400:
 *         description: Datos inválidos
 *       404:
 *         description: Usuario no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 *   delete:
 *     summary: Eliminar usuario
 *     description: |
 *       Elimina un usuario del sistema.
 *       
 *       **Permisos requeridos:**
 *       - CAN_DELETE_USERS
 *       
 *       **⚠️ PRECAUCIÓN:**
 *       - No se puede eliminar el usuario autenticado actualmente
 *       - No se puede eliminar el único usuario con rol ADMIN
 *       - Elimina permanentemente (no soft delete)
 *       
 *       **Auditoría:** Se registra en el log de auditoría.
 *       
 *       **Realtime:** Emite evento userDeleted vía WebSocket.
 *       
 *       **CQRS:**
 *       - Command: DeleteUserCommand
 *       - Handler: DeleteUserHandler
 *     tags:
 *       - Users - CRUD
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del usuario
 *     responses:
 *       200:
 *         description: Usuario eliminado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message: { type: 'string', example: 'Usuario eliminado exitosamente' }
 *       400:
 *         description: No se puede eliminar (usuario actual o último admin)
 *       404:
 *         description: Usuario no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/user/username/{username}:
 *   get:
 *     summary: '[LEGACY] Obtener usuario por username'
 *     description: |
 *       ⚠️ **LEGACY**: Este endpoint no se usa actualmente.
 *       
 *       Obtiene un usuario por su nombre de usuario.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_USERS
 *       
 *       **CQRS:**
 *       - Query: GetUserByUsernameQuery
 *       - Handler: GetUserByUsernameHandler
 *     tags:
 *       - Users - CRUD
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: username
 *         required: true
 *         schema:
 *           type: string
 *         description: Username del usuario
 *         example: 'jdoe'
 *     responses:
 *       200:
 *         description: Información del usuario
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   $ref: '#/components/schemas/UserWithPermissions'
 *       404:
 *         description: Usuario no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/user/{id}/toggle-status:
 *   patch:
 *     summary: Activar/Desactivar usuario
 *     description: |
 *       Cambia el estado activo/inactivo de un usuario.
 *       
 *       **Permisos requeridos:**
 *       - CAN_UPDATE_USERS
 *       
 *       **Comportamiento:**
 *       - Al desactivar: El usuario NO podrá iniciar sesión
 *       - Al activar: El usuario podrá iniciar sesión nuevamente
 *       - No se puede desactivar el usuario autenticado actualmente
 *       
 *       **Auditoría:** Se registra en el log de auditoría.
 *       
 *       **Realtime:** Emite evento userUpdated vía WebSocket.
 *       
 *       **CQRS:**
 *       - Command: UpdateUserCommand (parcial)
 *       - Handler: UpdateUserHandler
 *     tags:
 *       - Users - CRUD
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del usuario
 *     responses:
 *       200:
 *         description: Estado del usuario cambiado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message: { type: 'string', example: 'Usuario activado/desactivado exitosamente' }
 *                 data:
 *                   type: object
 *                   properties:
 *                     isActive: { type: 'boolean', example: false }
 *       400:
 *         description: No se puede desactivar (usuario actual)
 *       404:
 *         description: Usuario no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/user/{id}/change-password:
 *   patch:
 *     summary: Cambiar contraseña
 *     description: |
 *       Permite a un usuario cambiar su propia contraseña.
 *       
 *       **Autenticación requerida:** Sí
 *       
 *       **Validaciones:**
 *       - La contraseña actual debe ser correcta
 *       - La nueva contraseña debe tener mínimo 8 caracteres
 *       - La nueva contraseña debe ser diferente a la actual
 *       - Solo el usuario autenticado puede cambiar su propia contraseña
 *       
 *       **Auditoría:** Se registra en el log de auditoría.
 *       
 *       **CQRS:**
 *       - Command: ChangePasswordCommand
 *       - Handler: ChangePasswordHandler
 *     tags:
 *       - Users - CRUD
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del usuario (debe ser el usuario autenticado)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ChangePasswordRequest'
 *     responses:
 *       200:
 *         description: Contraseña cambiada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message: { type: 'string', example: 'Contraseña cambiada exitosamente' }
 *       400:
 *         description: Contraseña actual incorrecta o validación fallida
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         description: No puedes cambiar la contraseña de otro usuario
 *       404:
 *         description: Usuario no encontrado
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Obtener usuario autenticado
 *     description: |
 *       Obtiene la información del usuario autenticado actualmente.
 *       
 *       **Autenticación requerida:** Sí
 *       
 *       **Incluye:**
 *       - Información completa del usuario
 *       - Rol con nombre legible
 *       - Lista de permisos actuales
 *       
 *       **CQRS:**
 *       - Query: GetAuthenticatedUserQuery
 *       - Handler: GetAuthenticatedUserHandler
 *     tags:
 *       - Users - Auth
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Información del usuario autenticado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   $ref: '#/components/schemas/UserWithPermissions'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: '[DEPRECATED] Crear usuario (legacy)'
 *     deprecated: true
 *     description: |
 *       ⚠️ **DEPRECADO**: Este endpoint será removido en la versión 3.0.0.
 *       
 *       **Usar en su lugar:** POST /api/users
 *       
 *       La creación de usuarios se movió a /api/users para mejor organización REST.
 *     tags:
 *       - Users - Deprecated
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateUserRequest'
 *     responses:
 *       201:
 *         description: Usuario creado
 *         headers:
 *           Deprecation:
 *             schema:
 *               type: string
 *             description: 'version="3.0.0"'
 *           Link:
 *             schema:
 *               type: string
 *             description: '<https://api.parkiu.com/api/users>; rel="successor-version"'
 *       400:
 *         description: Datos inválidos
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */

/**
 * @swagger
 * /api/auth/register-test-user:
 *   post:
 *     summary: '[TEST ONLY] Crear usuario de prueba'
 *     description: |
 *       ⚠️ **SOLO PARA TESTING**: Este endpoint NO requiere autenticación.
 *       
 *       **NO USAR EN PRODUCCIÓN**
 *       
 *       Permite crear un usuario de prueba sin autenticación para facilitar testing.
 *     tags:
 *       - Users - Deprecated
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateUserRequest'
 *     responses:
 *       201:
 *         description: Usuario de prueba creado
 *       400:
 *         description: Datos inválidos
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

module.exports = { userSchemas };
