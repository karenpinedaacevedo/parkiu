const CreateReservationCommand = require('../../core/services/features/reservations/command/createReservation/createReservationCommand');
const UpdateReservationCommand = require('../../core/services/features/reservations/command/updateReservation/updateReservationCommand');
const DeleteReservationCommand = require('../../core/services/features/reservations/command/deleteReservation/deleteReservationCommand');
const GetReservationsQuery = require('../../core/services/features/reservations/queries/getReservations/getReservationsQuery');
const GetReservationByIdQuery = require('../../core/services/features/reservations/queries/getReservationById/getReservationByIdQuery');
const GetReservationStatsQuery = require('../../core/services/features/reservations/queries/getReservationStats/getReservationStatsQuery');
const GetReservationsByUserQuery = require('../../core/services/features/reservations/queries/getReservationsByUser/getReservationsByUserQuery');
const GetReservationsByCellQuery = require('../../core/services/features/reservations/queries/getReservationsByCell/getReservationsByCellQuery');
const CheckAvailabilityQuery = require('../../core/services/features/reservations/queries/checkAvailability/checkAvailabilityQuery');
const CancelReservationCommand = require('../../core/services/features/reservations/command/cancelReservation/cancelReservationCommand');
const CompleteReservationCommand = require('../../core/services/features/reservations/command/completeReservation/completeReservationCommand');
const logger = require('../../core/utils/logger');
const auditService = require('../../core/services/auditService');
const { createError, ERROR_MESSAGES } = require('../../shared/utils/errorMessages');

class ReservationController {
  constructor(
    getReservationsHandler,
    getReservationByIdHandler,
    createReservationHandler,
    updateReservationHandler,
    deleteReservationHandler,
    getReservationStatsHandler,
    getReservationsByUserHandler,
    getReservationsByCellHandler,
    checkAvailabilityHandler,
    cancelReservationHandler,
    completeReservationHandler,
    realtimeEvents = null // ← NUEVO: Para emitir eventos en tiempo real
  ) {
    this.getReservationsHandler = getReservationsHandler;
    this.getReservationByIdHandler = getReservationByIdHandler;
    this.createReservationHandler = createReservationHandler;
    this.updateReservationHandler = updateReservationHandler;
    this.deleteReservationHandler = deleteReservationHandler;
    this.getReservationStatsHandler = getReservationStatsHandler;
    this.getReservationsByUserHandler = getReservationsByUserHandler;
    this.getReservationsByCellHandler = getReservationsByCellHandler;
    this.checkAvailabilityHandler = checkAvailabilityHandler;
    this.cancelReservationHandler = cancelReservationHandler;
    this.completeReservationHandler = completeReservationHandler;
    this.realtimeEvents = realtimeEvents; // ← NUEVO
  }

  async getReservations(req, res) {
    try {
      const filters = {
        status: req.query.status,
        priority: req.query.priority,
        userId: req.query.userId,
        cellId: req.query.cellId,
        dateFrom: req.query.dateFrom,
        dateTo: req.query.dateTo,
        search: req.query.search,
        page: req.query.page,
        limit: req.query.limit
      };

      const result = await this.getReservationsHandler.handle({ ...filters });
      
      return res.status(200).json({
        success: true,
        data: result.data,
        total: result.total,
        page: result.page,
        limit: result.limit
      });
    } catch (error) {
      logger.error('Error obteniendo reservas', { error: error.message });
      return res.status(500).json({
        success: false,
        message: 'Error interno al obtener las reservas',
        error: error.message
      });
    }
  }

  async getReservationById(req, res) {
    try {
      const { id } = req.params;
      const reservation = await this.getReservationByIdHandler.handle({ id });
      
      if (!reservation) {
        return res.status(404).json({
          success: false,
          message: 'Reserva no encontrada'
        });
      }

      return res.status(200).json({
        success: true,
        data: reservation
      });
    } catch (error) {
      logger.error('Error obteniendo reserva por ID', { error: error.message });
      return res.status(500).json({
        success: false,
        message: 'Error interno al obtener la reserva',
        error: error.message
      });
    }
  }

  async createReservation(req, res) {
    try {
      logger.info('📥 Recibiendo solicitud de reserva:', req.body);
      
      const command = new CreateReservationCommand({
        ...req.body,
        createdBy: req.user.username
      });

      const result = await this.createReservationHandler.handle(command);
      
      // Si es una respuesta múltiple (con la estructura { success, created, failed, results })
      if (result && typeof result === 'object' && 'created' in result && 'failed' in result) {
        logger.info(`✅ Reservas múltiples: ${result.created} creadas, ${result.failed} fallidas`);
        
        // 📋 AUDITORÍA: Reservas múltiples creadas
        await auditService.log({
          userId: req.user.id,
          userEmail: req.user.email,
          userName: req.user.username,
          action: 'RESERVATION_CREATED_BULK',
          module: 'RESERVATIONS',
          description: `${result.created} reserva(s) creada(s), ${result.failed} fallida(s)`,
          newData: { created: result.created, failed: result.failed },
          ip: req.ip || req.connection?.remoteAddress,
          userAgent: req.get('user-agent'),
          success: result.success
        });
        
        return res.status(result.success ? 201 : 207).json({
          success: result.success,
          message: `${result.created} reserva(s) creada(s) exitosamente, ${result.failed} fallida(s)`,
          data: result
        });
      }
      
      // Si es una reserva simple
      logger.info('✅ Reserva simple creada exitosamente');
      
      // 📋 AUDITORÍA: Reserva creada
      await auditService.log({
        userId: req.user.id,
        userEmail: req.user.email,
        userName: req.user.username,
        action: 'RESERVATION_CREATED',
        module: 'RESERVATIONS',
        description: `Reserva creada para celda ${result.cellId}`,
        resourceId: result._id,
        newData: {
          cellId: result.cellId,
          startTime: result.startTime,
          endTime: result.endTime,
          status: result.status,
          userId: result.userId
        },
        ip: req.ip || req.connection?.remoteAddress,
        userAgent: req.get('user-agent'),
        success: true
      });
      
      // Emitir evento de WebSocket
      if (this.realtimeEvents) {
        this.realtimeEvents.emitReservationCreated(result);
        this.realtimeEvents.emitReservationStatsUpdated();
      }
      
      return res.status(201).json({
        success: true,
        message: 'Reserva creada exitosamente',
        data: result
      });
    } catch (error) {
      logger.error('❌ Error creando reserva:', { 
        message: error.message,
        body: req.body 
      });
      
      // 📋 AUDITORÍA: Error al crear reserva
      await auditService.log({
        userId: req.user.id,
        userEmail: req.user.email,
        userName: req.user.username,
        action: 'RESERVATION_CREATED',
        module: 'RESERVATIONS',
        description: 'Error al crear reserva',
        newData: req.body,
        ip: req.ip || req.connection?.remoteAddress,
        userAgent: req.get('user-agent'),
        success: false,
        errorMessage: error.message
      });
      
      const errorResponse = createError('RESERVATION', 'CREATION_FAILED', error.message, 'ERR_RES_003');
      return res.status(400).json(errorResponse);
    }
  }

  async updateReservation(req, res) {
    try {
      const { id } = req.params;
      
      // Obtener datos anteriores para auditoría
      const oldReservationQuery = new GetReservationByIdQuery(id);
      const oldReservation = await this.getReservationByIdHandler.handle(oldReservationQuery);
      
      const updateData = {
        ...req.body,
        lastModifiedBy: req.user.username
      };

      const reservation = await this.updateReservationHandler.handle({ id, ...updateData });
      
      // 📋 AUDITORÍA: Reserva actualizada
      await auditService.log({
        userId: req.user.id,
        userEmail: req.user.email,
        userName: req.user.username,
        action: 'RESERVATION_UPDATED',
        module: 'RESERVATIONS',
        description: `Reserva ${id} actualizada`,
        resourceId: id,
        oldData: { startTime: oldReservation.data.startTime, endTime: oldReservation.data.endTime, status: oldReservation.data.status },
        newData: { startTime: reservation.startTime, endTime: reservation.endTime, status: reservation.status },
        ip: req.ip || req.connection?.remoteAddress,
        userAgent: req.get('user-agent'),
        success: true
      });
      
      // Emitir evento de WebSocket
      if (this.realtimeEvents) {
        this.realtimeEvents.emitReservationUpdated(reservation);
        this.realtimeEvents.emitReservationStatsUpdated();
      }
      
      return res.status(200).json({
        success: true,
        message: 'Reserva actualizada exitosamente',
        data: reservation
      });
    } catch (error) {
      logger.error('Error actualizando reserva', { error: error.message });
      
      // 📋 AUDITORÍA: Error
      await auditService.log({
        userId: req.user.id,
        userEmail: req.user.email,
        userName: req.user.username,
        action: 'RESERVATION_UPDATED',
        module: 'RESERVATIONS',
        description: `Error al actualizar reserva ${req.params.id}`,
        resourceId: req.params.id,
        ip: req.ip || req.connection?.remoteAddress,
        userAgent: req.get('user-agent'),
        success: false,
        errorMessage: error.message
      });
      
      const errorResponse = createError('RESERVATION', 'UPDATE_FAILED', error.message, 'ERR_RES_004');
      return res.status(400).json(errorResponse);
    }
  }

  async deleteReservation(req, res) {
    try {
      const { id } = req.params;
      
      // Obtener datos antes de eliminar
      const reservationQuery = new GetReservationByIdQuery(id);
      const reservation = await this.getReservationByIdHandler.handle(reservationQuery);
      
      await this.deleteReservationHandler.handle({ id });
      
      // 📋 AUDITORÍA: Reserva eliminada
      await auditService.log({
        userId: req.user.id,
        userEmail: req.user.email,
        userName: req.user.username,
        action: 'RESERVATION_DELETED',
        module: 'RESERVATIONS',
        description: `Reserva ${id} eliminada`,
        resourceId: id,
        oldData: { cellId: reservation.data.cellId, status: reservation.data.status },
        ip: req.ip || req.connection?.remoteAddress,
        userAgent: req.get('user-agent'),
        success: true
      });
      
      // Emitir evento de WebSocket
      if (this.realtimeEvents) {
        this.realtimeEvents.emitReservationDeleted(id);
        this.realtimeEvents.emitReservationStatsUpdated();
      }
      
      return res.status(200).json({
        success: true,
        message: 'Reserva eliminada exitosamente'
      });
    } catch (error) {
      logger.error('Error eliminando reserva', { error: error.message });
      
      // 📋 AUDITORÍA: Error
      await auditService.log({
        userId: req.user.id,
        userEmail: req.user.email,
        userName: req.user.username,
        action: 'RESERVATION_DELETED',
        module: 'RESERVATIONS',
        description: `Error al eliminar reserva ${req.params.id}`,
        resourceId: req.params.id,
        ip: req.ip || req.connection?.remoteAddress,
        userAgent: req.get('user-agent'),
        success: false,
        errorMessage: error.message
      });
      
      const errorResponse = createError('RESERVATION', 'DELETE_FAILED', error.message, 'ERR_RES_005');
      return res.status(400).json(errorResponse);
    }
  }

  async getReservationStats(req, res) {
    try {
      const stats = await this.getReservationStatsHandler.handle();
      
      return res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      logger.error('Error obteniendo estadísticas de reservas', { error: error.message });
      return res.status(500).json({
        success: false,
        message: 'Error interno al obtener las estadísticas',
        error: error.message
      });
    }
  }

  async getReservationsByUser(req, res) {
    try {
      const { userId } = req.params;
      const reservations = await this.getReservationsByUserHandler.handle({ userId });
      
      return res.status(200).json({
        success: true,
        data: reservations,
        count: reservations.length
      });
    } catch (error) {
      logger.error('Error obteniendo reservas del usuario', { error: error.message });
      return res.status(500).json({
        success: false,
        message: 'Error interno al obtener las reservas del usuario',
        error: error.message
      });
    }
  }

  async getReservationsByCell(req, res) {
    try {
      const { cellId } = req.params;
      const reservations = await this.getReservationsByCellHandler.handle({ cellId });
      
      return res.status(200).json({
        success: true,
        data: reservations,
        count: reservations.length
      });
    } catch (error) {
      logger.error('Error obteniendo reservas de la celda', { error: error.message });
      return res.status(500).json({
        success: false,
        message: 'Error interno al obtener las reservas de la celda',
        error: error.message
      });
    }
  }

  async checkAvailability(req, res) {
    try {
      const { cellId, startTime, endTime } = req.query;
      
      if (!cellId || !startTime || !endTime) {
        return res.status(400).json({
          success: false,
          message: 'cellId, startTime y endTime son requeridos'
        });
      }

      const isAvailable = await this.checkAvailabilityHandler.handle({
        cellId,
        startTime,
        endTime
      });
      
      return res.status(200).json({
        success: true,
        data: { available: isAvailable }
      });
    } catch (error) {
      logger.error('Error verificando disponibilidad', { error: error.message });
      return res.status(500).json({
        success: false,
        message: 'Error interno al verificar la disponibilidad',
        error: error.message
      });
    }
  }

  async cancelReservation(req, res) {
    try {
      const { id } = req.params;
      const reservation = await this.cancelReservationHandler.handle({ id });
      
      // 📋 AUDITORÍA: Reserva cancelada
      await auditService.log({
        userId: req.user.id,
        userEmail: req.user.email,
        userName: req.user.username,
        action: 'RESERVATION_CANCELLED',
        module: 'RESERVATIONS',
        description: `Reserva ${id} cancelada`,
        resourceId: id,
        newData: { status: 'cancelada' },
        ip: req.ip || req.connection?.remoteAddress,
        userAgent: req.get('user-agent'),
        success: true
      });
      
      // Emitir evento de WebSocket
      if (this.realtimeEvents) {
        this.realtimeEvents.emitReservationCancelled(reservation);
        this.realtimeEvents.emitReservationStatsUpdated();
      }
      
      return res.status(200).json({
        success: true,
        message: 'Reserva cancelada exitosamente',
        data: reservation
      });
    } catch (error) {
      logger.error('Error cancelando reserva', { error: error.message });
      
      // 📋 AUDITORÍA: Error
      await auditService.log({
        userId: req.user.id,
        userEmail: req.user.email,
        userName: req.user.username,
        action: 'RESERVATION_CANCELLED',
        module: 'RESERVATIONS',
        description: `Error al cancelar reserva ${req.params.id}`,
        resourceId: req.params.id,
        ip: req.ip || req.connection?.remoteAddress,
        userAgent: req.get('user-agent'),
        success: false,
        errorMessage: error.message
      });
      
      const errorResponse = createError('RESERVATION', 'CANCEL_FAILED', error.message, 'ERR_RES_006');
      return res.status(400).json(errorResponse);
    }
  }

  async completeReservation(req, res) {
    try {
      const { id } = req.params;
      const reservation = await this.completeReservationHandler.handle({ id });
      
      // 📋 AUDITORÍA: Reserva completada
      await auditService.log({
        userId: req.user.id,
        userEmail: req.user.email,
        userName: req.user.username,
        action: 'RESERVATION_COMPLETED',
        module: 'RESERVATIONS',
        description: `Reserva ${id} completada`,
        resourceId: id,
        newData: { status: 'completada' },
        ip: req.ip || req.connection?.remoteAddress,
        userAgent: req.get('user-agent'),
        success: true
      });
      
      // Emitir evento de WebSocket
      if (this.realtimeEvents) {
        this.realtimeEvents.emitReservationCompleted(reservation);
        this.realtimeEvents.emitReservationStatsUpdated();
      }
      
      return res.status(200).json({
        success: true,
        message: 'Reserva completada exitosamente',
        data: reservation
      });
    } catch (error) {
      logger.error('Error completando reserva', { error: error.message });
      
      // 📋 AUDITORÍA: Error
      await auditService.log({
        userId: req.user.id,
        userEmail: req.user.email,
        userName: req.user.username,
        action: 'RESERVATION_COMPLETED',
        module: 'RESERVATIONS',
        description: `Error al completar reserva ${req.params.id}`,
        resourceId: req.params.id,
        ip: req.ip || req.connection?.remoteAddress,
        userAgent: req.get('user-agent'),
        success: false,
        errorMessage: error.message
      });
      
      const errorResponse = createError('RESERVATION', 'COMPLETE_FAILED', error.message, 'ERR_RES_007');
      return res.status(400).json(errorResponse);
    }
  }
}

module.exports = ReservationController;
