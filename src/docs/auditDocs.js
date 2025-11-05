/**
 * @swagger
 * tags:
 *   - name: Audit
 *     description: Sistema de auditoría y logs del sistema
 */

/**
 * SCHEMAS DE AUDITORÍA
 */
const auditSchemas = {
  AuditLog: {
    type: 'object',
    properties: {
      _id: { type: 'string', example: '507f1f77bcf86cd799439011' },
      action: {
        type: 'string',
        description: 'Acción realizada',
        example: 'USER_CREATE'
      },
      userId: {
        type: 'string',
        description: 'ID del usuario que realizó la acción',
        example: '507f1f77bcf86cd799439012'
      },
      username: {
        type: 'string',
        description: 'Username del usuario',
        example: 'admin'
      },
      entityType: {
        type: 'string',
        description: 'Tipo de entidad afectada',
        example: 'User'
      },
      entityId: {
        type: 'string',
        description: 'ID de la entidad afectada',
        example: '507f1f77bcf86cd799439013'
      },
      details: {
        type: 'object',
        description: 'Detalles adicionales de la acción'
      },
      ipAddress: {
        type: 'string',
        description: 'IP desde donde se realizó la acción',
        example: '192.168.1.100'
      },
      timestamp: {
        type: 'string',
        format: 'date-time',
        description: 'Momento de la acción'
      }
    }
  },

  AuditStats: {
    type: 'object',
    properties: {
      totalLogs: { type: 'number', example: 1250, description: 'Total de registros' },
      logsByAction: {
        type: 'object',
        additionalProperties: { type: 'number' },
        example: {
          'USER_CREATE': 150,
          'USER_UPDATE': 320,
          'USER_DELETE': 25,
          'LOGIN': 650,
          'LOGOUT': 105
        },
        description: 'Cantidad de logs por tipo de acción'
      },
      logsByUser: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            userId: { type: 'string' },
            username: { type: 'string' },
            count: { type: 'number' }
          }
        },
        description: 'Usuarios más activos'
      },
      dateRange: {
        type: 'object',
        properties: {
          start: { type: 'string', format: 'date-time' },
          end: { type: 'string', format: 'date-time' }
        },
        description: 'Rango de fechas de los registros'
      }
    }
  }
};

/**
 * @swagger
 * /api/audit:
 *   get:
 *     summary: Obtener registros de auditoría
 *     description: |
 *       Obtiene registros de auditoría con filtros y paginación.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_SYSTEM
 *       
 *       **Filtros disponibles:**
 *       - action: Tipo de acción (USER_CREATE, USER_UPDATE, etc.)
 *       - userId: Filtrar por usuario
 *       - entityType: Tipo de entidad (User, Role, etc.)
 *       - startDate/endDate: Rango de fechas
 *       - page/limit: Paginación
 *       
 *       **CQRS:**
 *       - Query: GetAuditLogsQuery
 *       - Handler: GetAuditLogsHandler
 *     tags:
 *       - Audit
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: action
 *         schema:
 *           type: string
 *         example: 'USER_CREATE'
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *       - in: query
 *         name: entityType
 *         schema:
 *           type: string
 *         example: 'User'
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: page
 *         schema:
 *           type: number
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: number
 *         example: 50
 *     responses:
 *       200:
 *         description: Lista de registros de auditoría
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   type: object
 *                   properties:
 *                     logs:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/AuditLog'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page: { type: 'number' }
 *                         limit: { type: 'number' }
 *                         total: { type: 'number' }
 *                         totalPages: { type: 'number' }
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/audit/stats:
 *   get:
 *     summary: Obtener estadísticas de auditoría
 *     description: |
 *       Obtiene estadísticas de los registros de auditoría.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_SYSTEM
 *       
 *       **Incluye:**
 *       - Total de registros
 *       - Distribución por tipo de acción
 *       - Usuarios más activos
 *       - Rango de fechas
 *       
 *       **CQRS:**
 *       - Query: GetAuditStatsQuery
 *       - Handler: GetAuditStatsHandler
 *     tags:
 *       - Audit
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Estadísticas de auditoría
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   $ref: '#/components/schemas/AuditStats'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/audit/active-users:
 *   get:
 *     summary: Obtener usuarios más activos
 *     description: |
 *       Obtiene la lista de usuarios más activos según los registros de auditoría.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_SYSTEM
 *       
 *       **CQRS:**
 *       - Query: GetActiveUsersQuery
 *       - Handler: GetActiveUsersHandler
 *     tags:
 *       - Audit
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: number
 *         description: Cantidad de usuarios a retornar
 *         example: 10
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Usuarios más activos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       userId: { type: 'string' }
 *                       username: { type: 'string' }
 *                       count: { type: 'number' }
 *                       lastActivity: { type: 'string', format: 'date-time' }
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/audit/export:
 *   get:
 *     summary: Exportar registros de auditoría
 *     description: |
 *       Exporta registros de auditoría a formato CSV.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_SYSTEM
 *       
 *       **Formato:** CSV con todas las columnas del log de auditoría.
 *       
 *       **CQRS:**
 *       - Command: ExportAuditLogsCommand
 *       - Handler: ExportAuditLogsHandler
 *     tags:
 *       - Audit
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: action
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Archivo CSV descargado
 *         content:
 *           text/csv:
 *             schema:
 *               type: string
 *               format: binary
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/audit/{id}:
 *   get:
 *     summary: Obtener registro por ID
 *     description: |
 *       Obtiene un registro específico de auditoría.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_SYSTEM
 *       
 *       **CQRS:**
 *       - Query: GetAuditLogByIdQuery
 *       - Handler: GetAuditLogByIdHandler
 *     tags:
 *       - Audit
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Registro de auditoría
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   $ref: '#/components/schemas/AuditLog'
 *       404:
 *         description: Registro no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/audit/cleanup:
 *   delete:
 *     summary: Limpiar registros antiguos
 *     description: |
 *       Elimina registros de auditoría antiguos según retención configurada.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_SYSTEM
 *       
 *       **⚠️ PRECAUCIÓN:** Esta operación es permanente.
 *       
 *       **Recomendación:** Exportar registros antes de limpiar.
 *       
 *       **CQRS:**
 *       - Command: CleanupAuditLogsCommand
 *       - Handler: CleanupAuditLogsHandler
 *     tags:
 *       - Audit
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: daysToKeep
 *         schema:
 *           type: number
 *         description: Días de retención
 *         example: 90
 *     responses:
 *       200:
 *         description: Registros eliminados
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 message: { type: 'string', example: 'Se eliminaron 500 registros' }
 *                 deletedCount: { type: 'number', example: 500 }
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

module.exports = { auditSchemas };

