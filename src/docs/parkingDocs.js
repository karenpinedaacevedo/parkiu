/**
 * @swagger
 * tags:
 *   - name: Parking - Status
 *     description: Estado completo del parqueadero y estadísticas
 *   - name: Parking - Cells
 *     description: Gestión de celdas de parqueo
 *   - name: Parking - Deprecated
 *     description: Endpoints legacy (deprecados en v3.0.0)
 */

/**
 * SCHEMAS DE PARKING
 */
const parkingSchemas = {
  ParkingCell: {
    type: 'object',
    properties: {
      id: {
        type: 'string',
        description: 'ID único de la celda',
        example: '507f1f77bcf86cd799439011'
      },
      idStatic: {
        type: 'string',
        description: 'ID estático de la celda (número visible)',
        example: 'A-001'
      },
      state: {
        type: 'string',
        enum: ['disponible', 'ocupado', 'reservado', 'inhabilitado'],
        description: 'Estado actual de la celda',
        example: 'disponible'
      },
      type: {
        type: 'string',
        enum: ['estacionamiento', 'moto', 'discapacitado', 'vip'],
        description: 'Tipo de celda',
        example: 'estacionamiento'
      },
      lastModifiedBy: {
        type: 'string',
        description: 'Usuario que modificó por última vez',
        example: '507f1f77bcf86cd799439011'
      },
      lastModifiedDate: {
        type: 'string',
        format: 'date-time',
        description: 'Fecha de última modificación'
      },
      currentReservation: {
        type: 'object',
        description: 'Reserva actual (si está reservado u ocupado)',
        properties: {
          reservationId: { type: 'string' },
          userId: { type: 'string' },
          userName: { type: 'string' },
          startTime: { type: 'string', format: 'date-time' },
          endTime: { type: 'string', format: 'date-time' },
          status: { type: 'string', enum: ['pendiente', 'activa', 'completada', 'cancelada'] }
        }
      }
    }
  },

  UpdateCellStatusRequest: {
    type: 'object',
    required: ['state'],
    properties: {
      state: {
        type: 'string',
        enum: ['disponible', 'ocupado', 'reservado', 'inhabilitado'],
        description: 'Nuevo estado de la celda',
        example: 'ocupado'
      },
      reason: {
        type: 'string',
        description: 'Razón del cambio de estado (opcional)',
        example: 'Mantenimiento programado'
      }
    }
  },

  BulkUpdateStatusRequest: {
    type: 'object',
    required: ['cells'],
    properties: {
      cells: {
        type: 'array',
        items: {
          type: 'object',
          required: ['id', 'state'],
          properties: {
            id: {
              type: 'string',
              description: 'ID de la celda',
              example: '507f1f77bcf86cd799439011'
            },
            state: {
              type: 'string',
              enum: ['disponible', 'ocupado', 'reservado', 'inhabilitado'],
              description: 'Nuevo estado',
              example: 'disponible'
            },
            reason: {
              type: 'string',
              description: 'Razón del cambio (opcional)',
              example: 'Fin de mantenimiento'
            }
          }
        },
        description: 'Lista de celdas a actualizar',
        example: [
          { id: '507f1f77bcf86cd799439011', state: 'disponible' },
          { id: '507f1f77bcf86cd799439012', state: 'ocupado' }
        ]
      },
      globalReason: {
        type: 'string',
        description: 'Razón común para todos los cambios (opcional)',
        example: 'Actualización masiva después de evento'
      }
    }
  },

  ParkingStats: {
    type: 'object',
    properties: {
      total: {
        type: 'number',
        description: 'Total de celdas',
        example: 100
      },
      available: {
        type: 'number',
        description: 'Celdas disponibles',
        example: 45
      },
      occupied: {
        type: 'number',
        description: 'Celdas ocupadas',
        example: 35
      },
      reserved: {
        type: 'number',
        description: 'Celdas reservadas',
        example: 15
      },
      disabled: {
        type: 'number',
        description: 'Celdas inhabilitadas',
        example: 5
      },
      occupancyRate: {
        type: 'number',
        description: 'Tasa de ocupación (%)',
        example: 52.6
      },
      availabilityRate: {
        type: 'number',
        description: 'Tasa de disponibilidad (%)',
        example: 47.4
      },
      byType: {
        type: 'object',
        properties: {
          estacionamiento: { type: 'number', example: 80 },
          moto: { type: 'number', example: 10 },
          discapacitado: { type: 'number', example: 5 },
          vip: { type: 'number', example: 5 }
        },
        description: 'Distribución por tipo de celda'
      }
    }
  },

  Recommendation: {
    type: 'object',
    properties: {
      cellId: {
        type: 'string',
        description: 'ID de la celda recomendada',
        example: '507f1f77bcf86cd799439011'
      },
      cellNumber: {
        type: 'string',
        description: 'Número de la celda',
        example: 'A-001'
      },
      score: {
        type: 'number',
        description: 'Puntaje de recomendación (0-100)',
        example: 85
      },
      reasons: {
        type: 'array',
        items: {
          type: 'string'
        },
        description: 'Razones de la recomendación',
        example: ['Cerca de la entrada', 'Disponible frecuentemente', 'Tipo de celda solicitado']
      },
      distance: {
        type: 'number',
        description: 'Distancia desde punto de referencia (metros)',
        example: 15.5
      }
    }
  },

  ParkingStatus: {
    type: 'object',
    properties: {
      cells: {
        type: 'array',
        items: {
          $ref: '#/components/schemas/ParkingCell'
        },
        description: 'Lista de todas las celdas'
      },
      stats: {
        $ref: '#/components/schemas/ParkingStats',
        description: 'Estadísticas del parqueadero'
      },
      recommendations: {
        type: 'array',
        items: {
          $ref: '#/components/schemas/Recommendation'
        },
        description: 'Celdas recomendadas para estacionar'
      },
      lastUpdate: {
        type: 'string',
        format: 'date-time',
        description: 'Última actualización del estado'
      }
    }
  }
};

/**
 * @swagger
 * /api/parking:
 *   get:
 *     summary: Obtener estado completo del parqueadero
 *     description: |
 *       Obtiene el estado completo del parqueadero incluyendo celdas, estadísticas y recomendaciones.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_DASHBOARD
 *       
 *       **Incluye:**
 *       - Lista completa de celdas con su estado actual
 *       - Estadísticas de ocupación y disponibilidad
 *       - Recomendaciones inteligentes de celdas
 *       - Información de reservas activas
 *       
 *       **Realtime:** Los datos se actualizan automáticamente vía WebSocket.
 *       
 *       **UseCase:** GetParkingCellWithRecommendationsUseCase
 *       
 *       **Reemplaza a:** GET /api/dashboard (deprecado)
 *     tags:
 *       - Parking - Status
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: includeReservations
 *         schema:
 *           type: boolean
 *         description: Incluir información de reservas activas
 *         example: true
 *     responses:
 *       200:
 *         description: Estado completo del parqueadero
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   $ref: '#/components/schemas/ParkingStatus'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/parking/stats:
 *   get:
 *     summary: Obtener estadísticas del parqueadero
 *     description: |
 *       Obtiene solo las estadísticas del parqueadero sin las celdas.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_DASHBOARD
 *       
 *       **Incluye:**
 *       - Total de celdas por estado
 *       - Tasas de ocupación y disponibilidad
 *       - Distribución por tipo de celda
 *       
 *       **Uso:** Ideal para dashboards y widgets de monitoreo.
 *     tags:
 *       - Parking - Status
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Estadísticas del parqueadero
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   $ref: '#/components/schemas/ParkingStats'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/parking/recommendations:
 *   get:
 *     summary: Obtener recomendaciones de celdas
 *     description: |
 *       Obtiene recomendaciones inteligentes de celdas disponibles.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_DASHBOARD
 *       
 *       **Algoritmo de recomendación:**
 *       - Análisis de patrones históricos de uso
 *       - Proximidad a entradas/salidas
 *       - Disponibilidad frecuente
 *       - Tipo de celda preferido
 *       
 *       **Handler:** GetRecommendationsHandler
 *     tags:
 *       - Parking - Status
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: cellType
 *         schema:
 *           type: string
 *           enum: ['estacionamiento', 'moto', 'discapacitado', 'vip']
 *         description: Filtrar recomendaciones por tipo de celda
 *         example: 'estacionamiento'
 *       - in: query
 *         name: limit
 *         schema:
 *           type: number
 *         description: Cantidad máxima de recomendaciones
 *         example: 5
 *     responses:
 *       200:
 *         description: Lista de celdas recomendadas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Recommendation'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/parking/cells:
 *   get:
 *     summary: Obtener todas las celdas
 *     description: |
 *       Obtiene la lista completa de celdas de parqueo.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_PARKING_CELLS
 *       
 *       **Incluye:**
 *       - Información de cada celda
 *       - Estado actual
 *       - Reserva activa (si aplica)
 *       - Última modificación
 *       
 *       **Handler:** GetAllParkingCellHandler
 *       
 *       **Realtime:** Los cambios se emiten vía WebSocket.
 *       
 *       **Reemplaza a:** GET /api/parking-cells (deprecado)
 *     tags:
 *       - Parking - Cells
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: state
 *         schema:
 *           type: string
 *           enum: ['disponible', 'ocupado', 'reservado', 'inhabilitado']
 *         description: Filtrar por estado
 *         example: 'disponible'
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: ['estacionamiento', 'moto', 'discapacitado', 'vip']
 *         description: Filtrar por tipo
 *         example: 'estacionamiento'
 *     responses:
 *       200:
 *         description: Lista de celdas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/ParkingCell'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/parking/cells/{id}:
 *   get:
 *     summary: Obtener celda por ID
 *     description: |
 *       Obtiene información detallada de una celda específica.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_PARKING_CELLS
 *       
 *       **Incluye:**
 *       - Estado actual
 *       - Historial reciente de cambios
 *       - Reserva activa (si aplica)
 *     tags:
 *       - Parking - Cells
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la celda
 *         example: '507f1f77bcf86cd799439011'
 *       - in: query
 *         name: includeHistory
 *         schema:
 *           type: boolean
 *         description: Incluir historial de cambios
 *         example: true
 *     responses:
 *       200:
 *         description: Información de la celda
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   $ref: '#/components/schemas/ParkingCell'
 *       404:
 *         description: Celda no encontrada
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/parking/cells/{id}/status:
 *   put:
 *     summary: Actualizar estado de una celda
 *     description: |
 *       Actualiza el estado de una celda específica.
 *       
 *       **Permisos requeridos:**
 *       - CAN_UPDATE_PARKING_CELLS
 *       
 *       **Estados válidos:**
 *       - disponible: Celda libre para uso
 *       - ocupado: Celda en uso actualmente
 *       - reservado: Celda con reserva activa
 *       - inhabilitado: Celda fuera de servicio
 *       
 *       **Validaciones:**
 *       - Solo se puede cambiar a "reservado" si hay una reserva activa
 *       - No se puede cambiar de "ocupado" a "disponible" si hay una reserva
 *       
 *       **Auditoría:** Se registra en el historial de cambios.
 *       
 *       **Realtime:** Emite evento de actualización vía WebSocket.
 *       
 *       **Handler:** UpsertParkingCellHandler
 *       
 *       **Reemplaza a:** PUT /api/parking-cells/:id/status (deprecado)
 *     tags:
 *       - Parking - Cells
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la celda
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateCellStatusRequest'
 *           examples:
 *             makeAvailable:
 *               summary: Liberar celda
 *               value:
 *                 state: 'disponible'
 *             makeOccupied:
 *               summary: Marcar como ocupada
 *               value:
 *                 state: 'ocupado'
 *             disable:
 *               summary: Inhabilitar celda
 *               value:
 *                 state: 'inhabilitado'
 *                 reason: 'Mantenimiento programado'
 *     responses:
 *       200:
 *         description: Estado actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 message: { type: 'string', example: 'Estado actualizado exitosamente' }
 *                 data:
 *                   $ref: '#/components/schemas/ParkingCell'
 *       400:
 *         description: Estado inválido o transición no permitida
 *       404:
 *         description: Celda no encontrada
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/parking/cells/bulk-status:
 *   post:
 *     summary: Actualizar múltiples celdas
 *     description: |
 *       Actualiza el estado de múltiples celdas en una sola operación.
 *       
 *       **Permisos requeridos:**
 *       - CAN_BULK_UPDATE_PARKING_CELLS
 *       
 *       **Casos de uso:**
 *       - Liberar múltiples celdas después de un evento
 *       - Inhabilitar sección completa por mantenimiento
 *       - Sincronización masiva con dispositivos IoT
 *       
 *       **Comportamiento:**
 *       - Operación atómica: Si falla una, se revierten todas
 *       - Se valida cada celda individualmente
 *       - Se registra historial para cada cambio
 *       
 *       **Auditoría:** Se registra en el historial de cambios.
 *       
 *       **Realtime:** Emite evento de actualización masiva vía WebSocket.
 *       
 *       **UseCase:** BulkStatusWithHistoryUseCase
 *       
 *       **Reemplaza a:** POST /api/parking-cells/bulk-status (deprecado)
 *     tags:
 *       - Parking - Cells
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BulkUpdateStatusRequest'
 *           examples:
 *             releaseSection:
 *               summary: Liberar sección completa
 *               value:
 *                 cells: [
 *                   { id: '507f1f77bcf86cd799439011', state: 'disponible' },
 *                   { id: '507f1f77bcf86cd799439012', state: 'disponible' },
 *                   { id: '507f1f77bcf86cd799439013', state: 'disponible' }
 *                 ]
 *                 globalReason: 'Fin de evento especial'
 *             disableForMaintenance:
 *               summary: Inhabilitar por mantenimiento
 *               value:
 *                 cells: [
 *                   { id: '507f1f77bcf86cd799439011', state: 'inhabilitado', reason: 'Reparación de iluminación' },
 *                   { id: '507f1f77bcf86cd799439012', state: 'inhabilitado', reason: 'Reparación de iluminación' }
 *                 ]
 *     responses:
 *       200:
 *         description: Celdas actualizadas exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 message: { type: 'string', example: 'Celdas actualizadas exitosamente' }
 *                 data:
 *                   type: object
 *                   properties:
 *                     updatedCount: { type: 'number', example: 15 }
 *                     cells:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/ParkingCell'
 *       400:
 *         description: Datos inválidos o celdas no encontradas
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/dashboard:
 *   get:
 *     summary: '[DEPRECATED] Obtener datos del dashboard'
 *     deprecated: true
 *     description: |
 *       ⚠️ **DEPRECADO**: Este endpoint será removido en la versión 3.0.0.
 *       
 *       **Usar en su lugar:** GET /api/parking
 *       
 *       Obtiene datos del dashboard (celdas + estadísticas).
 *     tags:
 *       - Parking - Deprecated
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Datos del dashboard
 *         headers:
 *           Deprecation:
 *             schema:
 *               type: string
 *             description: 'version="3.0.0"'
 *           Sunset:
 *             schema:
 *               type: string
 *             description: Fecha de remoción del endpoint
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ParkingStatus'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */

/**
 * @swagger
 * /api/parking-cells:
 *   get:
 *     summary: '[DEPRECATED] Obtener todas las celdas'
 *     deprecated: true
 *     description: |
 *       ⚠️ **DEPRECADO**: Este endpoint será removido en la versión 3.0.0.
 *       
 *       **Usar en su lugar:** GET /api/parking/cells
 *     tags:
 *       - Parking - Deprecated
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de celdas
 *         headers:
 *           Deprecation:
 *             schema:
 *               type: string
 *             description: 'version="3.0.0"'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */

/**
 * @swagger
 * /api/parking-cells/{id}/status:
 *   put:
 *     summary: '[DEPRECATED] Actualizar estado de celda'
 *     deprecated: true
 *     description: |
 *       ⚠️ **DEPRECADO**: Este endpoint será removido en la versión 3.0.0.
 *       
 *       **Usar en su lugar:** PUT /api/parking/cells/:id/status
 *     tags:
 *       - Parking - Deprecated
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateCellStatusRequest'
 *     responses:
 *       200:
 *         description: Estado actualizado
 *         headers:
 *           Deprecation:
 *             schema:
 *               type: string
 *             description: 'version="3.0.0"'
 */

/**
 * @swagger
 * /api/parking-cells/bulk-status:
 *   post:
 *     summary: '[DEPRECATED] Actualización masiva'
 *     deprecated: true
 *     description: |
 *       ⚠️ **DEPRECADO**: Este endpoint será removido en la versión 3.0.0.
 *       
 *       **Usar en su lugar:** POST /api/parking/cells/bulk-status
 *     tags:
 *       - Parking - Deprecated
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BulkUpdateStatusRequest'
 *     responses:
 *       200:
 *         description: Celdas actualizadas
 *         headers:
 *           Deprecation:
 *             schema:
 *               type: string
 *             description: 'version="3.0.0"'
 */

module.exports = { parkingSchemas };
