/**
 * @swagger
 * tags:
 *   - name: Roles - Queries
 *     description: Consulta de roles y estadísticas
 *   - name: Roles - Management
 *     description: Gestión CRUD de roles y permisos
 */

/**
 * SCHEMAS DE ROLES
 */
const roleSchemas = {
  Role: {
    type: 'object',
    properties: {
      id: {
        type: 'string',
        description: 'ID único del rol',
        example: '507f1f77bcf86cd799439011'
      },
      code: {
        type: 'string',
        description: 'Código único del rol',
        example: 'ADMIN'
      },
      name: {
        type: 'string',
        description: 'Nombre descriptivo del rol',
        example: 'Administrador'
      },
      description: {
        type: 'string',
        description: 'Descripción detallada del rol',
        example: 'Acceso completo a todas las funcionalidades del sistema'
      },
      permissions: {
        type: 'array',
        items: {
          type: 'string'
        },
        description: 'Lista de códigos de permisos asignados',
        example: ['CAN_VIEW_USERS', 'CAN_CREATE_USERS', 'CAN_UPDATE_USERS']
      },
      isActive: {
        type: 'boolean',
        description: 'Si el rol está activo',
        example: true
      },
      createdAt: {
        type: 'string',
        format: 'date-time',
        description: 'Fecha de creación'
      },
      updatedAt: {
        type: 'string',
        format: 'date-time',
        description: 'Fecha de última actualización'
      }
    }
  },

  RoleWithDetails: {
    type: 'object',
    properties: {
      id: { type: 'string', example: '507f1f77bcf86cd799439011' },
      code: { type: 'string', example: 'MANAGER' },
      name: { type: 'string', example: 'Gerente' },
      description: { type: 'string', example: 'Gestión de operaciones del parqueadero' },
      permissions: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            code: { type: 'string', example: 'CAN_VIEW_PARKING' },
            name: { type: 'string', example: 'Ver Parqueadero' },
            description: { type: 'string', example: 'Ver estado del parqueadero' },
            category: { type: 'string', example: 'PARKING' }
          }
        },
        description: 'Lista de permisos con detalles completos'
      },
      usersCount: {
        type: 'number',
        description: 'Cantidad de usuarios con este rol',
        example: 5
      },
      isActive: { type: 'boolean', example: true },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' }
    }
  },

  CreateRoleRequest: {
    type: 'object',
    required: ['code', 'name'],
    properties: {
      code: {
        type: 'string',
        description: 'Código único del rol (uppercase sin espacios)',
        pattern: '^[A-Z_]+$',
        example: 'OPERATOR'
      },
      name: {
        type: 'string',
        description: 'Nombre descriptivo',
        example: 'Operador'
      },
      description: {
        type: 'string',
        description: 'Descripción detallada (opcional)',
        example: 'Personal operativo del parqueadero'
      },
      permissions: {
        type: 'array',
        items: {
          type: 'string'
        },
        description: 'Lista inicial de códigos de permisos',
        example: ['CAN_VIEW_PARKING', 'CAN_VIEW_RESERVATIONS']
      },
      isActive: {
        type: 'boolean',
        description: 'Estado inicial del rol',
        default: true,
        example: true
      }
    }
  },

  UpdateRoleRequest: {
    type: 'object',
    properties: {
      name: {
        type: 'string',
        example: 'Supervisor de Operaciones'
      },
      description: {
        type: 'string',
        example: 'Supervisión de operaciones y reportes'
      },
      permissions: {
        type: 'array',
        items: {
          type: 'string'
        },
        description: 'Lista actualizada de permisos',
        example: ['CAN_VIEW_PARKING', 'CAN_VIEW_RESERVATIONS', 'CAN_VIEW_REPORTS']
      },
      isActive: {
        type: 'boolean',
        example: true
      }
    }
  },

  UpdateRolePermissionsRequest: {
    type: 'object',
    required: ['permissions'],
    properties: {
      permissions: {
        type: 'array',
        items: {
          type: 'string'
        },
        description: 'Lista completa de códigos de permisos (reemplaza los existentes)',
        example: ['CAN_VIEW_USERS', 'CAN_CREATE_USERS', 'CAN_UPDATE_USERS']
      }
    }
  },

  RolesStats: {
    type: 'object',
    properties: {
      totalRoles: {
        type: 'number',
        description: 'Total de roles en el sistema',
        example: 5
      },
      activeRoles: {
        type: 'number',
        description: 'Roles activos',
        example: 4
      },
      inactiveRoles: {
        type: 'number',
        description: 'Roles inactivos',
        example: 1
      },
      rolesWithUsers: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            roleCode: { type: 'string', example: 'ADMIN' },
            roleName: { type: 'string', example: 'Administrador' },
            usersCount: { type: 'number', example: 3 }
          }
        },
        description: 'Distribución de usuarios por rol'
      },
      permissionsDistribution: {
        type: 'object',
        properties: {
          avgPermissionsPerRole: { type: 'number', example: 15.4 },
          maxPermissions: { type: 'number', example: 45 },
          minPermissions: { type: 'number', example: 5 }
        },
        description: 'Estadísticas de distribución de permisos'
      }
    }
  }
};

/**
 * @swagger
 * /api/admin/roles/stats:
 *   get:
 *     summary: Obtener estadísticas de roles
 *     description: |
 *       Obtiene estadísticas generales sobre los roles del sistema.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_USERS
 *       
 *       **Incluye:**
 *       - Total de roles (activos/inactivos)
 *       - Distribución de usuarios por rol
 *       - Estadísticas de permisos por rol
 *       
 *       **CQRS:**
 *       - Query: GetRolesStatsQuery
 *       - Handler: RoleQueryHandler
 *     tags:
 *       - Roles - Queries
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Estadísticas de roles
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   $ref: '#/components/schemas/RolesStats'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/admin/roles/{id}:
 *   get:
 *     summary: Obtener rol por ID
 *     description: |
 *       Obtiene información detallada de un rol específico.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_USERS
 *       
 *       **Incluye:**
 *       - Información básica del rol
 *       - Lista de permisos con detalles
 *       - Cantidad de usuarios con este rol
 *       
 *       **CQRS:**
 *       - Query: GetRoleByIdQuery
 *       - Handler: RoleQueryHandler
 *     tags:
 *       - Roles - Queries
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del rol
 *         example: '507f1f77bcf86cd799439011'
 *       - in: query
 *         name: includeDetails
 *         schema:
 *           type: boolean
 *         description: Incluir detalles de permisos y usuarios
 *         example: true
 *     responses:
 *       200:
 *         description: Información del rol
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   $ref: '#/components/schemas/RoleWithDetails'
 *       404:
 *         description: Rol no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 *   put:
 *     summary: Actualizar rol
 *     description: |
 *       Actualiza la información de un rol existente.
 *       
 *       **Permisos requeridos:**
 *       - CAN_CHANGE_USER_PERMISSIONS
 *       
 *       **Nota:** El código del rol NO puede ser modificado.
 *       
 *       **Auditoría:** Se registra en el log de auditoría.
 *       
 *       **Cache:** Se invalida automáticamente después de la actualización.
 *       
 *       **CQRS:**
 *       - Command: UpdateRoleCommand
 *       - Handler: RoleCommandHandler
 *     tags:
 *       - Roles - Management
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del rol
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateRoleRequest'
 *     responses:
 *       200:
 *         description: Rol actualizado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 message: { type: 'string', example: 'Rol actualizado exitosamente' }
 *                 data:
 *                   $ref: '#/components/schemas/Role'
 *       400:
 *         description: Datos inválidos
 *       404:
 *         description: Rol no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 *   delete:
 *     summary: Eliminar rol
 *     description: |
 *       Elimina un rol del sistema.
 *       
 *       **Permisos requeridos:**
 *       - CAN_CHANGE_USER_PERMISSIONS
 *       
 *       **⚠️ PRECAUCIÓN:**
 *       - No se pueden eliminar roles del sistema (core roles: ADMIN, MANAGER, OPERATOR)
 *       - Verifica que no haya usuarios asignados antes de eliminar
 *       - Se recomienda desactivar en lugar de eliminar
 *       
 *       **Auditoría:** Se registra en el log de auditoría.
 *       
 *       **Cache:** Se invalida automáticamente después de la eliminación.
 *       
 *       **CQRS:**
 *       - Command: DeleteRoleCommand
 *       - Handler: RoleCommandHandler
 *     tags:
 *       - Roles - Management
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del rol
 *     responses:
 *       200:
 *         description: Rol eliminado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 message: { type: 'string', example: 'Rol eliminado exitosamente' }
 *       400:
 *         description: No se puede eliminar (rol del sistema o con usuarios asignados)
 *       404:
 *         description: Rol no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/admin/roles:
 *   get:
 *     summary: Obtener todos los roles
 *     description: |
 *       Obtiene la lista completa de roles del sistema.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_USERS
 *       
 *       **Filtros opcionales:**
 *       - isActive: Filtrar por estado activo/inactivo
 *       - includePermissions: Incluir lista de permisos
 *       - includeUsersCount: Incluir cantidad de usuarios por rol
 *       
 *       **CQRS:**
 *       - Query: GetAllRolesQuery
 *       - Handler: RoleQueryHandler
 *     tags:
 *       - Roles - Queries
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Filtrar por estado
 *         example: true
 *       - in: query
 *         name: includePermissions
 *         schema:
 *           type: boolean
 *         description: Incluir lista de permisos
 *         example: true
 *       - in: query
 *         name: includeUsersCount
 *         schema:
 *           type: boolean
 *         description: Incluir cantidad de usuarios
 *         example: true
 *     responses:
 *       200:
 *         description: Lista de roles
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/RoleWithDetails'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 *   post:
 *     summary: Crear nuevo rol
 *     description: |
 *       Crea un nuevo rol en el sistema.
 *       
 *       **Permisos requeridos:**
 *       - CAN_CHANGE_USER_PERMISSIONS
 *       
 *       **Validaciones:**
 *       - El código debe ser único
 *       - El código debe ser uppercase sin espacios
 *       - Los permisos deben existir en el sistema
 *       
 *       **Auditoría:** Se registra en el log de auditoría.
 *       
 *       **Cache:** Se invalida automáticamente después de la creación.
 *       
 *       **CQRS:**
 *       - Command: CreateRoleCommand
 *       - Handler: RoleCommandHandler
 *     tags:
 *       - Roles - Management
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateRoleRequest'
 *           examples:
 *             operatorRole:
 *               summary: Rol de Operador
 *               value:
 *                 code: 'OPERATOR'
 *                 name: 'Operador'
 *                 description: 'Personal operativo del parqueadero'
 *                 permissions: ['CAN_VIEW_PARKING', 'CAN_VIEW_RESERVATIONS']
 *                 isActive: true
 *             securityRole:
 *               summary: Rol de Seguridad
 *               value:
 *                 code: 'SECURITY'
 *                 name: 'Seguridad'
 *                 description: 'Personal de seguridad con acceso limitado'
 *                 permissions: ['CAN_VIEW_PARKING', 'CAN_VIEW_DEVICES']
 *                 isActive: true
 *     responses:
 *       201:
 *         description: Rol creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 message: { type: 'string', example: 'Rol creado exitosamente' }
 *                 data:
 *                   $ref: '#/components/schemas/Role'
 *       400:
 *         description: Datos inválidos o código duplicado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/admin/roles/{id}/permissions:
 *   put:
 *     summary: Actualizar permisos de un rol
 *     description: |
 *       Actualiza la lista completa de permisos de un rol.
 *       
 *       **Permisos requeridos:**
 *       - CAN_CHANGE_USER_PERMISSIONS
 *       
 *       **Comportamiento:**
 *       - Reemplaza completamente la lista de permisos existente
 *       - Valida que todos los permisos existan en el sistema
 *       - Actualiza automáticamente el cache de permisos
 *       
 *       **Auditoría:** Se registra en el log de auditoría.
 *       
 *       **Cache:** Se invalida automáticamente después de la actualización.
 *       
 *       **Realtime:** Emite evento para actualizar usuarios conectados con este rol.
 *       
 *       **CQRS:**
 *       - Command: UpdateRolePermissionsCommand
 *       - Handler: RoleCommandHandler
 *     tags:
 *       - Roles - Management
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del rol
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateRolePermissionsRequest'
 *           examples:
 *             basicPermissions:
 *               summary: Permisos básicos
 *               value:
 *                 permissions: ['CAN_VIEW_PARKING', 'CAN_VIEW_RESERVATIONS']
 *             fullPermissions:
 *               summary: Permisos completos
 *               value:
 *                 permissions: [
 *                   'CAN_VIEW_USERS',
 *                   'CAN_CREATE_USERS',
 *                   'CAN_UPDATE_USERS',
 *                   'CAN_DELETE_USERS',
 *                   'CAN_TOGGLE_USER_STATUS',
 *                   'CAN_CHANGE_USER_PERMISSIONS'
 *                 ]
 *     responses:
 *       200:
 *         description: Permisos actualizados
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 message: { type: 'string', example: 'Permisos del rol actualizados exitosamente' }
 *                 data:
 *                   $ref: '#/components/schemas/Role'
 *       400:
 *         description: Permisos inválidos o inexistentes
 *       404:
 *         description: Rol no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/admin/roles/{id}/toggle:
 *   patch:
 *     summary: Activar/Desactivar rol
 *     description: |
 *       Cambia el estado activo/inactivo de un rol.
 *       
 *       **Permisos requeridos:**
 *       - CAN_CHANGE_USER_PERMISSIONS
 *       
 *       **Comportamiento:**
 *       - Al desactivar: Los usuarios con este rol NO podrán iniciar sesión
 *       - Al activar: Los usuarios con este rol podrán iniciar sesión nuevamente
 *       
 *       **⚠️ PRECAUCIÓN:**
 *       - No se pueden desactivar roles del sistema (ADMIN)
 *       - Desactivar un rol afecta a TODOS los usuarios con ese rol
 *       
 *       **Auditoría:** Se registra en el log de auditoría.
 *       
 *       **Cache:** Se invalida automáticamente después del cambio.
 *       
 *       **Realtime:** Emite evento para desconectar usuarios si el rol se desactiva.
 *       
 *       **CQRS:**
 *       - Command: ToggleRoleCommand
 *       - Handler: RoleCommandHandler
 *     tags:
 *       - Roles - Management
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del rol
 *     responses:
 *       200:
 *         description: Estado del rol cambiado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 message: { type: 'string', example: 'Rol activado/desactivado exitosamente' }
 *                 data:
 *                   type: object
 *                   properties:
 *                     isActive: { type: 'boolean', example: false }
 *                     affectedUsers: { type: 'number', example: 5, description: 'Cantidad de usuarios afectados' }
 *       400:
 *         description: No se puede desactivar (rol del sistema)
 *       404:
 *         description: Rol no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

module.exports = { roleSchemas };

