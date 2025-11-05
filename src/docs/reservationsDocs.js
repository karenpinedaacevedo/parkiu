/**
 * @swagger
 * tags:
 *   name: Reservations
 *   description: Gestión de reservas de celdas de parqueadero
 */

/**
 * @swagger
 * /api/reservations:
 *   get:
 *     summary: Obtener todas las reservas
 *     description: |
 *       Obtiene listado de reservas con filtros opcionales y paginación.
 *       
 *       **CQRS:**
 *       - Query: GetReservationsQuery
 *       - Handler: GetReservationsHandler
 *       
 *       **Filtros disponibles:**
 *       - status: activa, completada, cancelada, expirada
 *       - priority: baja, media, alta, urgente
 *       - userId: Filtrar por usuario específico
 *       - cellId: Filtrar por celda específica
 *       - dateFrom/dateTo: Rango de fechas
 *       - search: Búsqueda por nombre, email, location
 *     tags:
 *       - Reservations
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [activa, completada, cancelada, expirada]
 *         description: Filtrar por estado
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [baja, media, alta, urgente]
 *         description: Filtrar por prioridad
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *         description: Filtrar por ID de usuario
 *       - in: query
 *         name: cellId
 *         schema:
 *           type: string
 *         description: Filtrar por ID de celda
 *       - in: query
 *         name: dateFrom
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Fecha inicio del rango
 *       - in: query
 *         name: dateTo
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Fecha fin del rango
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Búsqueda por nombre, email o ubicación
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Número de página
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Límite de resultados por página
 *     responses:
 *       200:
 *         description: Reservas obtenidas exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Reservation'
 *                 total:
 *                   type: integer
 *                   example: 50
 *                 page:
 *                   type: integer
 *                   example: 1
 *                 limit:
 *                   type: integer
 *                   example: 10
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/reservations/{id}:
 *   get:
 *     summary: Obtener reserva por ID
 *     description: |
 *       Obtiene los detalles de una reserva específica.
 *       
 *       **CQRS:**
 *       - Query: GetReservationByIdQuery
 *       - Handler: GetReservationByIdHandler
 *     tags:
 *       - Reservations
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la reserva
 *     responses:
 *       200:
 *         description: Reserva encontrada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Reservation'
 *       404:
 *         description: Reserva no encontrada
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/reservations:
 *   post:
 *     summary: Crear nueva reserva
 *     description: |
 *       Crea una nueva reserva de celda de parqueadero.
 *       
 *       **CQRS:**
 *       - Command: CreateReservationCommand
 *       - Handler: CreateReservationHandler
 *       
 *       **Validaciones:**
 *       - La celda debe existir y estar disponible
 *       - El rango de fechas debe ser válido
 *       - No puede haber solapamiento con otras reservas
 *       
 *       **Eventos WebSocket:**
 *       - Emite: reservationCreated
 *     tags:
 *       - Reservations
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateReservationRequest'
 *     responses:
 *       201:
 *         description: Reserva creada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Reservation'
 *       400:
 *         description: Datos inválidos o celda no disponible
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/reservations/{id}:
 *   put:
 *     summary: Actualizar reserva
 *     description: |
 *       Actualiza los datos de una reserva existente.
 *       
 *       **CQRS:**
 *       - Command: UpdateReservationCommand
 *       - Handler: UpdateReservationHandler
 *       
 *       **Eventos WebSocket:**
 *       - Emite: reservationUpdated
 *     tags:
 *       - Reservations
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la reserva
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateReservationRequest'
 *     responses:
 *       200:
 *         description: Reserva actualizada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Reservation'
 *       404:
 *         description: Reserva no encontrada
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/reservations/{id}:
 *   delete:
 *     summary: Eliminar reserva
 *     description: |
 *       Elimina una reserva del sistema.
 *       
 *       **CQRS:**
 *       - Command: DeleteReservationCommand
 *       - Handler: DeleteReservationHandler
 *       
 *       **Eventos WebSocket:**
 *       - Emite: reservationDeleted
 *     tags:
 *       - Reservations
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la reserva
 *     responses:
 *       200:
 *         description: Reserva eliminada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Reserva eliminada exitosamente
 *       404:
 *         description: Reserva no encontrada
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/reservations/stats:
 *   get:
 *     summary: Obtener estadísticas de reservas
 *     description: |
 *       Obtiene estadísticas generales sobre las reservas del sistema.
 *       
 *       **CQRS:**
 *       - Query: GetReservationStatsQuery
 *       - Handler: GetReservationStatsHandler
 *     tags:
 *       - Reservations
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Estadísticas obtenidas exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/ReservationStats'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/reservations/user/{userId}:
 *   get:
 *     summary: Obtener reservas de un usuario
 *     description: |
 *       Obtiene todas las reservas de un usuario específico.
 *       
 *       **CQRS:**
 *       - Query: GetReservationsByUserQuery
 *       - Handler: GetReservationsByUserHandler
 *     tags:
 *       - Reservations
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del usuario
 *     responses:
 *       200:
 *         description: Reservas del usuario obtenidas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Reservation'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/reservations/cell/{cellId}:
 *   get:
 *     summary: Obtener reservas de una celda
 *     description: |
 *       Obtiene todas las reservas de una celda específica.
 *       
 *       **CQRS:**
 *       - Query: GetReservationsByCellQuery
 *       - Handler: GetReservationsByCellHandler
 *     tags:
 *       - Reservations
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: cellId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la celda
 *     responses:
 *       200:
 *         description: Reservas de la celda obtenidas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Reservation'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/reservations/check-availability:
 *   post:
 *     summary: Verificar disponibilidad de celda
 *     description: |
 *       Verifica si una celda está disponible en un rango de fechas.
 *       
 *       **CQRS:**
 *       - Query: CheckAvailabilityQuery
 *       - Handler: CheckAvailabilityHandler
 *     tags:
 *       - Reservations
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - cellId
 *               - startTime
 *               - endTime
 *             properties:
 *               cellId:
 *                 type: string
 *                 description: ID de la celda
 *                 example: "CELL-001"
 *               startTime:
 *                 type: string
 *                 format: date-time
 *                 description: Fecha/hora de inicio
 *                 example: "2025-11-03T08:00:00Z"
 *               endTime:
 *                 type: string
 *                 format: date-time
 *                 description: Fecha/hora de fin
 *                 example: "2025-11-03T10:00:00Z"
 *     responses:
 *       200:
 *         description: Disponibilidad verificada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     available:
 *                       type: boolean
 *                       example: true
 *                     conflictingReservations:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Reservation'
 *       400:
 *         description: Datos inválidos
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/reservations/{id}/cancel:
 *   patch:
 *     summary: Cancelar reserva
 *     description: |
 *       Cancela una reserva activa.
 *       
 *       **CQRS:**
 *       - Command: CancelReservationCommand
 *       - Handler: CancelReservationHandler
 *       
 *       **Eventos WebSocket:**
 *       - Emite: reservationCancelled
 *     tags:
 *       - Reservations
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la reserva
 *     responses:
 *       200:
 *         description: Reserva cancelada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Reservation'
 *       404:
 *         description: Reserva no encontrada
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/reservations/{id}/complete:
 *   patch:
 *     summary: Completar reserva
 *     description: |
 *       Marca una reserva como completada.
 *       
 *       **CQRS:**
 *       - Command: CompleteReservationCommand
 *       - Handler: CompleteReservationHandler
 *       
 *       **Eventos WebSocket:**
 *       - Emite: reservationCompleted
 *     tags:
 *       - Reservations
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la reserva
 *     responses:
 *       200:
 *         description: Reserva completada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Reservation'
 *       404:
 *         description: Reserva no encontrada
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * Schemas
 */
const reservationSchemas = {
  Reservation: {
    type: 'object',
    properties: {
      _id: {
        type: 'string',
        description: 'ID único de la reserva',
        example: '507f1f77bcf86cd799439011'
      },
      userId: {
        type: 'string',
        description: 'ID del usuario que hace la reserva',
        example: 'user123'
      },
      userName: {
        type: 'string',
        description: 'Nombre del usuario',
        example: 'Juan Pérez'
      },
      userEmail: {
        type: 'string',
        format: 'email',
        description: 'Email del usuario',
        example: 'juan.perez@example.com'
      },
      userPhone: {
        type: 'string',
        description: 'Teléfono del usuario',
        example: '+573001234567'
      },
      cellId: {
        type: 'string',
        description: 'ID de la celda reservada',
        example: 'CELL-001'
      },
      cellLocation: {
        type: 'string',
        description: 'Ubicación de la celda',
        example: 'A-01'
      },
      startTime: {
        type: 'string',
        format: 'date-time',
        description: 'Fecha/hora de inicio de la reserva',
        example: '2025-11-03T08:00:00Z'
      },
      endTime: {
        type: 'string',
        format: 'date-time',
        description: 'Fecha/hora de fin de la reserva',
        example: '2025-11-03T10:00:00Z'
      },
      status: {
        type: 'string',
        enum: ['activa', 'completada', 'cancelada', 'expirada'],
        description: 'Estado de la reserva',
        example: 'activa'
      },
      priority: {
        type: 'string',
        enum: ['baja', 'media', 'alta', 'urgente'],
        description: 'Prioridad de la reserva',
        example: 'media'
      },
      notes: {
        type: 'string',
        description: 'Notas adicionales',
        example: 'Vehículo rojo'
      },
      createdBy: {
        type: 'string',
        description: 'Usuario que creó la reserva',
        example: 'admin'
      },
      createdDate: {
        type: 'string',
        format: 'date-time',
        example: '2025-11-02T20:00:00Z'
      },
      lastModifiedDate: {
        type: 'string',
        format: 'date-time',
        example: '2025-11-02T20:00:00Z'
      },
      lastModifiedBy: {
        type: 'string',
        example: 'admin'
      }
    }
  },

  CreateReservationRequest: {
    type: 'object',
    required: ['userId', 'userName', 'userEmail', 'userPhone', 'cellId', 'cellLocation', 'startTime', 'endTime'],
    properties: {
      userId: {
        type: 'string',
        description: 'ID del usuario',
        example: 'user123'
      },
      userName: {
        type: 'string',
        description: 'Nombre del usuario',
        example: 'Juan Pérez'
      },
      userEmail: {
        type: 'string',
        format: 'email',
        description: 'Email del usuario',
        example: 'juan.perez@example.com'
      },
      userPhone: {
        type: 'string',
        description: 'Teléfono del usuario',
        example: '+573001234567'
      },
      cellId: {
        type: 'string',
        description: 'ID de la celda a reservar',
        example: 'CELL-001'
      },
      cellLocation: {
        type: 'string',
        description: 'Ubicación de la celda',
        example: 'A-01'
      },
      startTime: {
        type: 'string',
        format: 'date-time',
        description: 'Fecha/hora de inicio',
        example: '2025-11-03T08:00:00Z'
      },
      endTime: {
        type: 'string',
        format: 'date-time',
        description: 'Fecha/hora de fin',
        example: '2025-11-03T10:00:00Z'
      },
      priority: {
        type: 'string',
        enum: ['baja', 'media', 'alta', 'urgente'],
        description: 'Prioridad de la reserva',
        example: 'media'
      },
      notes: {
        type: 'string',
        description: 'Notas adicionales',
        example: 'Vehículo rojo'
      }
    }
  },

  UpdateReservationRequest: {
    type: 'object',
    properties: {
      startTime: {
        type: 'string',
        format: 'date-time',
        description: 'Nueva fecha/hora de inicio'
      },
      endTime: {
        type: 'string',
        format: 'date-time',
        description: 'Nueva fecha/hora de fin'
      },
      priority: {
        type: 'string',
        enum: ['baja', 'media', 'alta', 'urgente'],
        description: 'Nueva prioridad'
      },
      notes: {
        type: 'string',
        description: 'Notas actualizadas'
      }
    }
  },

  ReservationStats: {
    type: 'object',
    properties: {
      total: {
        type: 'integer',
        description: 'Total de reservas',
        example: 150
      },
      activas: {
        type: 'integer',
        description: 'Reservas activas',
        example: 45
      },
      completadas: {
        type: 'integer',
        description: 'Reservas completadas',
        example: 80
      },
      canceladas: {
        type: 'integer',
        description: 'Reservas canceladas',
        example: 20
      },
      expiradas: {
        type: 'integer',
        description: 'Reservas expiradas',
        example: 5
      },
      promedioHoras: {
        type: 'number',
        description: 'Promedio de horas por reserva',
        example: 2.5
      }
    }
  }
};

module.exports = {
  reservationSchemas
};

