const express = require('express');
const ReservationController = require('../controllers/reservationController');

// Importar todos los handlers
const GetReservationsHandler = require('../../core/services/features/reservations/queries/getReservations/getReservationsHandler');
const GetReservationByIdHandler = require('../../core/services/features/reservations/queries/getReservationById/getReservationByIdHandler');
const CreateReservationHandler = require('../../core/services/features/reservations/command/createReservation/createReservationHandler');
const UpdateReservationHandler = require('../../core/services/features/reservations/command/updateReservation/updateReservationHandler');
const DeleteReservationHandler = require('../../core/services/features/reservations/command/deleteReservation/deleteReservationHandler');
const GetReservationStatsHandler = require('../../core/services/features/reservations/queries/getReservationStats/getReservationStatsHandler');
const GetReservationsByUserHandler = require('../../core/services/features/reservations/queries/getReservationsByUser/getReservationsByUserHandler');
const GetReservationsByCellHandler = require('../../core/services/features/reservations/queries/getReservationsByCell/getReservationsByCellHandler');
const CheckAvailabilityHandler = require('../../core/services/features/reservations/queries/checkAvailability/checkAvailabilityHandler');
const CancelReservationHandler = require('../../core/services/features/reservations/command/cancelReservation/cancelReservationHandler');
const CompleteReservationHandler = require('../../core/services/features/reservations/command/completeReservation/completeReservationHandler');

// Importar repository
const ReservationRepository = require('../../infrastructure/repositories/reservationRepository');

const router = express.Router();

module.exports = ({ authService, tokenBlacklist, io }) => {
  // Crear instancia del repository
  const reservationRepository = new ReservationRepository(io);

  // Crear instancias de todos los handlers
  const getReservationsHandler = new GetReservationsHandler(reservationRepository);
  const getReservationByIdHandler = new GetReservationByIdHandler(reservationRepository);
  const createReservationHandler = new CreateReservationHandler(reservationRepository);
  const updateReservationHandler = new UpdateReservationHandler(reservationRepository);
  const deleteReservationHandler = new DeleteReservationHandler(reservationRepository);
  const getReservationStatsHandler = new GetReservationStatsHandler(reservationRepository);
  const getReservationsByUserHandler = new GetReservationsByUserHandler(reservationRepository);
  const getReservationsByCellHandler = new GetReservationsByCellHandler(reservationRepository);
  const checkAvailabilityHandler = new CheckAvailabilityHandler(reservationRepository);
  const cancelReservationHandler = new CancelReservationHandler(reservationRepository);
  const completeReservationHandler = new CompleteReservationHandler(reservationRepository);

  // Crear instancia de RealtimeEvents
  const RealtimeEvents = require('../../infrastructure/websocket/realtimeEvents');
  const realtimeEvents = new RealtimeEvents(io);

  const reservationController = new ReservationController(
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
    realtimeEvents // ← NUEVO: Pasamos realtimeEvents para WebSocket
  );

  // Middleware de autenticación
  const { authMiddleware } = require('../middlewares/auth/authMiddleware');

  // Middleware de autenticación configurado
  const authMiddlewareInstance = authMiddleware(authService, tokenBlacklist);

  // Rutas de reservas
  router.get('/', authMiddlewareInstance, reservationController.getReservations.bind(reservationController));
  router.get('/stats', authMiddlewareInstance, reservationController.getReservationStats.bind(reservationController));
  router.get('/availability', authMiddlewareInstance, reservationController.checkAvailability.bind(reservationController));
  router.get('/user/:userId', authMiddlewareInstance, reservationController.getReservationsByUser.bind(reservationController));
  router.get('/cell/:cellId', authMiddlewareInstance, reservationController.getReservationsByCell.bind(reservationController));
  router.get('/:id', authMiddlewareInstance, reservationController.getReservationById.bind(reservationController));
  
  router.post('/', authMiddlewareInstance, reservationController.createReservation.bind(reservationController));
  router.put('/:id', authMiddlewareInstance, reservationController.updateReservation.bind(reservationController));
  router.patch('/:id/cancel', authMiddlewareInstance, reservationController.cancelReservation.bind(reservationController));
  router.patch('/:id/complete', authMiddlewareInstance, reservationController.completeReservation.bind(reservationController));
  router.delete('/:id', authMiddlewareInstance, reservationController.deleteReservation.bind(reservationController));

  return router;
};
