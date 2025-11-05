/**
 * @swagger
 * tags:
 *   - name: Permissions - Cache
 *     description: Gestión del sistema de cache de permisos
 *   - name: Permissions - Queries
 *     description: Consulta de permisos y categorías
 *   - name: Permissions - Management
 *     description: Gestión CRUD de permisos (requiere permisos de sistema)
 */

/**
 * SCHEMAS DE PERMISOS
 */
const permissionSchemas = {
  Permission: {
    type: 'object',
    properties: {
      id: {
        type: 'string',
        description: 'ID único del permiso',
        example: '507f1f77bcf86cd799439011'
      },
      code: {
        type: 'string',
        description: 'Código único del permiso',
        example: 'CAN_VIEW_USERS'
      },
      name: {
        type: 'string',
        description: 'Nombre descriptivo del permiso',
        example: 'Ver Usuarios'
      },
      description: {
        type: 'string',
        description: 'Descripción detallada del permiso',
        example: 'Permite visualizar la lista de usuarios del sistema'
      },
      category: {
        type: 'string',
        description: 'Categoría del permiso',
        enum: ['USERS', 'ROLES', 'PERMISSIONS', 'PARKING', 'RESERVATIONS', 'DEVICES', 'REPORTS', 'SYSTEM'],
        example: 'USERS'
      },
      isActive: {
        type: 'boolean',
        description: 'Si el permiso está activo',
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

  CreatePermissionRequest: {
    type: 'object',
    required: ['code', 'name', 'category'],
    properties: {
      code: {
        type: 'string',
        description: 'Código único del permiso (uppercase con guiones bajos)',
        pattern: '^CAN_[A-Z_]+$',
        example: 'CAN_EXPORT_DATA'
      },
      name: {
        type: 'string',
        description: 'Nombre descriptivo',
        example: 'Exportar Datos'
      },
      description: {
        type: 'string',
        description: 'Descripción detallada (opcional)',
        example: 'Permite exportar datos del sistema en diferentes formatos'
      },
      category: {
        type: 'string',
        enum: ['USERS', 'ROLES', 'PERMISSIONS', 'PARKING', 'RESERVATIONS', 'DEVICES', 'REPORTS', 'SYSTEM'],
        description: 'Categoría del permiso',
        example: 'REPORTS'
      },
      isActive: {
        type: 'boolean',
        description: 'Estado inicial del permiso',
        default: true,
        example: true
      }
    }
  },

  UpdatePermissionRequest: {
    type: 'object',
    properties: {
      name: {
        type: 'string',
        example: 'Exportar Datos Avanzados'
      },
      description: {
        type: 'string',
        example: 'Permite exportar datos con opciones avanzadas'
      },
      category: {
        type: 'string',
        enum: ['USERS', 'ROLES', 'PERMISSIONS', 'PARKING', 'RESERVATIONS', 'DEVICES', 'REPORTS', 'SYSTEM'],
        example: 'REPORTS'
      },
      isActive: {
        type: 'boolean',
        example: true
      }
    }
  },

  ValidatePermissionsRequest: {
    type: 'object',
    required: ['codes'],
    properties: {
      codes: {
        type: 'array',
        items: {
          type: 'string'
        },
        description: 'Lista de códigos de permisos a validar',
        example: ['CAN_VIEW_USERS', 'CAN_EDIT_USERS', 'CAN_INVALID_PERMISSION']
      }
    }
  },

  ValidatePermissionsResponse: {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: true
      },
      data: {
        type: 'object',
        properties: {
          valid: {
            type: 'boolean',
            description: 'Si todos los códigos son válidos',
            example: false
          },
          validCodes: {
            type: 'array',
            items: {
              type: 'string'
            },
            description: 'Códigos válidos encontrados',
            example: ['CAN_VIEW_USERS', 'CAN_EDIT_USERS']
          },
          invalidCodes: {
            type: 'array',
            items: {
              type: 'string'
            },
            description: 'Códigos inválidos',
            example: ['CAN_INVALID_PERMISSION']
          }
        }
      }
    }
  },

  PermissionCategory: {
    type: 'object',
    properties: {
      category: {
        type: 'string',
        description: 'Nombre de la categoría',
        example: 'USERS'
      },
      displayName: {
        type: 'string',
        description: 'Nombre para mostrar',
        example: 'Usuarios'
      },
      count: {
        type: 'number',
        description: 'Cantidad de permisos en esta categoría',
        example: 8
      },
      permissions: {
        type: 'array',
        items: {
          $ref: '#/components/schemas/Permission'
        },
        description: 'Lista de permisos de esta categoría (opcional)'
      }
    }
  },

  CacheStats: {
    type: 'object',
    properties: {
      hits: {
        type: 'number',
        description: 'Cantidad de consultas exitosas al cache',
        example: 1250
      },
      misses: {
        type: 'number',
        description: 'Cantidad de consultas fallidas (no en cache)',
        example: 85
      },
      invalidations: {
        type: 'number',
        description: 'Cantidad de invalidaciones del cache',
        example: 5
      },
      hitRate: {
        type: 'string',
        description: 'Porcentaje de hits del cache',
        example: '93.64%'
      },
      cacheSize: {
        type: 'object',
        properties: {
          permissions: {
            type: 'number',
            description: 'Cantidad de permisos en cache',
            example: 45
          },
          roles: {
            type: 'number',
            description: 'Cantidad de roles en cache',
            example: 5
          }
        }
      },
      ttl: {
        type: 'string',
        description: 'Tiempo de vida del cache',
        example: '300s'
      }
    }
  },

  SystemStatus: {
    type: 'object',
    properties: {
      totalPermissions: {
        type: 'number',
        description: 'Total de permisos en el sistema',
        example: 45
      },
      activePermissions: {
        type: 'number',
        description: 'Permisos activos',
        example: 42
      },
      inactivePermissions: {
        type: 'number',
        description: 'Permisos inactivos',
        example: 3
      },
      categoriesCount: {
        type: 'number',
        description: 'Cantidad de categorías',
        example: 8
      },
      categories: {
        type: 'array',
        items: {
          $ref: '#/components/schemas/PermissionCategory'
        },
        description: 'Distribución por categorías'
      },
      cacheStatus: {
        $ref: '#/components/schemas/CacheStats',
        description: 'Estado del cache de permisos'
      }
    }
  }
};

/**
 * @swagger
 * /api/admin/permissions/cache/stats:
 *   get:
 *     summary: Obtener estadísticas del cache
 *     description: |
 *       Obtiene estadísticas de uso del sistema de cache de permisos.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_SYSTEM
 *       
 *       **Incluye:**
 *       - Hits y misses del cache
 *       - Hit rate (porcentaje de efectividad)
 *       - Cantidad de elementos en cache
 *       - TTL configurado
 *       - Cantidad de invalidaciones
 *       
 *       **Uso:** Útil para monitorear performance y ajustar TTL
 *     tags:
 *       - Permissions - Cache
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Estadísticas del cache
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   $ref: '#/components/schemas/CacheStats'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/admin/permissions/cache/invalidate:
 *   post:
 *     summary: Invalidar cache de permisos
 *     description: |
 *       Invalida completamente el cache de permisos y roles.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_SYSTEM
 *       
 *       **Cuándo usar:**
 *       - Después de cambios masivos en permisos
 *       - Después de actualizaciones de roles
 *       - Para forzar recarga de datos
 *       
 *       **Nota:** El cache se volverá a llenar automáticamente con las siguientes consultas.
 *     tags:
 *       - Permissions - Cache
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cache invalidado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 message: { type: 'string', example: 'Cache invalidado exitosamente' }
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/admin/permissions/cache/warmup:
 *   post:
 *     summary: Calentar cache de permisos
 *     description: |
 *       Pre-carga el cache con todos los permisos y roles del sistema.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_SYSTEM
 *       
 *       **Cuándo usar:**
 *       - Al iniciar el servidor (automático)
 *       - Después de invalidar el cache
 *       - Para optimizar performance antes de picos de tráfico
 *       
 *       **Beneficio:** Reduce latencia en primeras consultas después del inicio.
 *     tags:
 *       - Permissions - Cache
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cache calentado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 message: { type: 'string', example: 'Cache calentado exitosamente' }
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/admin/permissions/system/status:
 *   get:
 *     summary: Obtener estado del sistema de permisos
 *     description: |
 *       Obtiene información general sobre el sistema de permisos.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_SYSTEM
 *       
 *       **Incluye:**
 *       - Total de permisos (activos/inactivos)
 *       - Distribución por categorías
 *       - Estado del cache
 *       
 *       **CQRS:**
 *       - Query: GetSystemStatusQuery
 *       - Handler: PermissionQueryHandler
 *     tags:
 *       - Permissions - Queries
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Estado del sistema
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   $ref: '#/components/schemas/SystemStatus'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/admin/permissions/categories:
 *   get:
 *     summary: Obtener categorías de permisos
 *     description: |
 *       Obtiene la lista de categorías de permisos disponibles.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_USERS
 *       
 *       **Categorías disponibles:**
 *       - USERS: Gestión de usuarios
 *       - ROLES: Gestión de roles
 *       - PERMISSIONS: Gestión de permisos
 *       - PARKING: Gestión de parqueadero
 *       - RESERVATIONS: Gestión de reservas
 *       - DEVICES: Gestión de dispositivos IoT
 *       - REPORTS: Reportes y analytics
 *       - SYSTEM: Administración del sistema
 *       
 *       **CQRS:**
 *       - Query: GetCategoriesQuery
 *       - Handler: PermissionQueryHandler
 *     tags:
 *       - Permissions - Queries
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: includePermissions
 *         schema:
 *           type: boolean
 *         description: Incluir permisos de cada categoría
 *         example: false
 *     responses:
 *       200:
 *         description: Lista de categorías
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/PermissionCategory'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/admin/permissions/validate:
 *   post:
 *     summary: Validar códigos de permisos
 *     description: |
 *       Valida si una lista de códigos de permisos existen en el sistema.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_USERS
 *       
 *       **Uso común:**
 *       - Validar permisos antes de asignarlos a roles
 *       - Verificar permisos en formularios de creación/edición
 *       - Validación en batch de múltiples códigos
 *       
 *       **CQRS:**
 *       - Query: ValidatePermissionsQuery
 *       - Handler: PermissionQueryHandler
 *     tags:
 *       - Permissions - Queries
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ValidatePermissionsRequest'
 *           examples:
 *             allValid:
 *               summary: Todos los códigos válidos
 *               value:
 *                 codes: ['CAN_VIEW_USERS', 'CAN_EDIT_USERS', 'CAN_DELETE_USERS']
 *             someInvalid:
 *               summary: Algunos códigos inválidos
 *               value:
 *                 codes: ['CAN_VIEW_USERS', 'CAN_INVALID_PERMISSION', 'CAN_EDIT_USERS']
 *     responses:
 *       200:
 *         description: Resultado de validación
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidatePermissionsResponse'
 *       400:
 *         description: Request inválido (codes no proporcionado)
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/admin/permissions/category/{category}:
 *   get:
 *     summary: Obtener permisos por categoría
 *     description: |
 *       Obtiene todos los permisos de una categoría específica.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_USERS
 *       
 *       **Categorías válidas:**
 *       USERS, ROLES, PERMISSIONS, PARKING, RESERVATIONS, DEVICES, REPORTS, SYSTEM
 *       
 *       **CQRS:**
 *       - Query: GetPermissionsByCategoryQuery
 *       - Handler: PermissionQueryHandler
 *     tags:
 *       - Permissions - Queries
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: category
 *         required: true
 *         schema:
 *           type: string
 *           enum: ['USERS', 'ROLES', 'PERMISSIONS', 'PARKING', 'RESERVATIONS', 'DEVICES', 'REPORTS', 'SYSTEM']
 *         description: Categoría de permisos
 *         example: 'USERS'
 *       - in: query
 *         name: onlyActive
 *         schema:
 *           type: boolean
 *         description: Solo permisos activos
 *         example: true
 *     responses:
 *       200:
 *         description: Lista de permisos de la categoría
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Permission'
 *       400:
 *         description: Categoría inválida
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/admin/permissions/{id}:
 *   get:
 *     summary: Obtener permiso por ID
 *     description: |
 *       Obtiene información detallada de un permiso específico.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_USERS
 *       
 *       **CQRS:**
 *       - Query: GetPermissionByIdQuery
 *       - Handler: PermissionQueryHandler
 *     tags:
 *       - Permissions - Queries
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del permiso
 *         example: '507f1f77bcf86cd799439011'
 *     responses:
 *       200:
 *         description: Información del permiso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   $ref: '#/components/schemas/Permission'
 *       404:
 *         description: Permiso no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 *   put:
 *     summary: Actualizar permiso
 *     description: |
 *       Actualiza la información de un permiso existente.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_SYSTEM
 *       
 *       **Nota:** El código del permiso NO puede ser modificado.
 *       
 *       **Auditoría:** Se registra en el log de auditoría.
 *       
 *       **Cache:** Se invalida automáticamente después de la actualización.
 *       
 *       **CQRS:**
 *       - Command: UpdatePermissionCommand
 *       - Handler: PermissionCommandHandler
 *     tags:
 *       - Permissions - Management
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del permiso
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdatePermissionRequest'
 *     responses:
 *       200:
 *         description: Permiso actualizado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 message: { type: 'string', example: 'Permiso actualizado exitosamente' }
 *                 data:
 *                   $ref: '#/components/schemas/Permission'
 *       400:
 *         description: Datos inválidos
 *       404:
 *         description: Permiso no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 *   delete:
 *     summary: Eliminar permiso
 *     description: |
 *       Elimina un permiso del sistema.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_SYSTEM
 *       
 *       **⚠️ PRECAUCIÓN:**
 *       - No se pueden eliminar permisos del sistema (core permissions)
 *       - Se recomienda desactivar en lugar de eliminar
 *       - Verifica que no esté asignado a roles antes de eliminar
 *       
 *       **Auditoría:** Se registra en el log de auditoría.
 *       
 *       **Cache:** Se invalida automáticamente después de la eliminación.
 *       
 *       **CQRS:**
 *       - Command: DeletePermissionCommand
 *       - Handler: PermissionCommandHandler
 *     tags:
 *       - Permissions - Management
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del permiso
 *     responses:
 *       200:
 *         description: Permiso eliminado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 message: { type: 'string', example: 'Permiso eliminado exitosamente' }
 *       400:
 *         description: No se puede eliminar (permiso del sistema o en uso)
 *       404:
 *         description: Permiso no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/admin/permissions:
 *   get:
 *     summary: Obtener todos los permisos
 *     description: |
 *       Obtiene la lista completa de permisos del sistema.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_USERS
 *       
 *       **Filtros opcionales:**
 *       - category: Filtrar por categoría
 *       - isActive: Filtrar por estado activo/inactivo
 *       - search: Búsqueda por código o nombre
 *       
 *       **CQRS:**
 *       - Query: GetAllPermissionsQuery
 *       - Handler: PermissionQueryHandler
 *     tags:
 *       - Permissions - Queries
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filtrar por categoría
 *         example: 'USERS'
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
 *         description: Búsqueda en código o nombre
 *         example: 'view'
 *     responses:
 *       200:
 *         description: Lista de permisos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Permission'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 *   post:
 *     summary: Crear nuevo permiso
 *     description: |
 *       Crea un nuevo permiso en el sistema.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_SYSTEM
 *       
 *       **⚠️ RECOMENDACIÓN:**
 *       Se recomienda gestionar permisos via migración para mejor control y trazabilidad.
 *       
 *       **Validaciones:**
 *       - El código debe ser único
 *       - El código debe seguir el patrón CAN_[ACTION]_[RESOURCE]
 *       - La categoría debe ser válida
 *       
 *       **Auditoría:** Se registra en el log de auditoría.
 *       
 *       **Cache:** Se invalida automáticamente después de la creación.
 *       
 *       **CQRS:**
 *       - Command: CreatePermissionCommand
 *       - Handler: PermissionCommandHandler
 *     tags:
 *       - Permissions - Management
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreatePermissionRequest'
 *           examples:
 *             userPermission:
 *               summary: Permiso de usuarios
 *               value:
 *                 code: 'CAN_EXPORT_USERS'
 *                 name: 'Exportar Usuarios'
 *                 description: 'Permite exportar la lista de usuarios'
 *                 category: 'USERS'
 *                 isActive: true
 *             reportPermission:
 *               summary: Permiso de reportes
 *               value:
 *                 code: 'CAN_CONFIGURE_REPORTS'
 *                 name: 'Configurar Reportes'
 *                 description: 'Permite configurar reportes automáticos'
 *                 category: 'REPORTS'
 *                 isActive: true
 *     responses:
 *       201:
 *         description: Permiso creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 message: { type: 'string', example: 'Permiso creado exitosamente' }
 *                 data:
 *                   $ref: '#/components/schemas/Permission'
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
 * /api/admin/permissions/{id}/toggle:
 *   patch:
 *     summary: Activar/Desactivar permiso
 *     description: |
 *       Cambia el estado activo/inactivo de un permiso.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_SYSTEM
 *       
 *       **Uso:**
 *       - Desactivar temporalmente un permiso sin eliminarlo
 *       - Reactivar un permiso previamente desactivado
 *       
 *       **Auditoría:** Se registra en el log de auditoría.
 *       
 *       **Cache:** Se invalida automáticamente después del cambio.
 *       
 *       **CQRS:**
 *       - Command: TogglePermissionCommand
 *       - Handler: PermissionCommandHandler
 *     tags:
 *       - Permissions - Management
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del permiso
 *     responses:
 *       200:
 *         description: Estado del permiso cambiado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 message: { type: 'string', example: 'Permiso activado/desactivado exitosamente' }
 *                 data:
 *                   type: object
 *                   properties:
 *                     isActive: { type: 'boolean', example: false }
 *       404:
 *         description: Permiso no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

module.exports = { permissionSchemas };

