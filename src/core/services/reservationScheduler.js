const logger = require('../utils/logger');

class ReservationScheduler {
  constructor(reservationRepository = null, parkingCellRepository = null) {
    this.reservationRepository = reservationRepository;
    this.parkingCellRepository = parkingCellRepository;
    this.scheduledTasks = new Map(); // Map<taskId, timeoutId>
    this.checkIntervalId = null;
    this.isRunning = false;
  }

  /**
   * Inyectar repositories (para lazy initialization)
   */
  setRepositories(reservationRepository, parkingCellRepository) {
    this.reservationRepository = reservationRepository;
    this.parkingCellRepository = parkingCellRepository;
  }

  /**
   * Iniciar el scheduler
   * Programa tareas específicas para cada reserva + verificación periódica de respaldo
   */
  async start() {
    if (this.isRunning) {
      logger.warn('⚠️  ReservationScheduler ya está corriendo');
      return;
    }

    if (!this.reservationRepository || !this.parkingCellRepository) {
      logger.error('❌ ReservationScheduler: repositories no inyectados');
      throw new Error('Repositories no configurados');
    }

    logger.info('🚀 Iniciando ReservationScheduler (basado en eventos)');
    
    // 1. Verificar y actualizar reservas activas/expiradas inmediatamente
    await this.checkAndUpdateReservations();

    // 2. Programar tareas para todas las reservas futuras
    await this.scheduleUpcomingReservations();

    // 3. Ejecutar verificación periódica cada 5 minutos como respaldo
    // (por si el servidor se reinició y hay tareas que no se programaron)
    this.checkIntervalId = setInterval(async () => {
      logger.info('🔄 Verificación periódica de respaldo...');
      await this.checkAndUpdateReservations();
      await this.scheduleUpcomingReservations();
    }, 5 * 60000); // 5 minutos

    this.isRunning = true;
    logger.info('✅ ReservationScheduler activo (basado en eventos + respaldo cada 5min)');
  }

  /**
   * Detener el scheduler y cancelar todas las tareas programadas
   */
  stop() {
    // Cancelar verificación periódica
    if (this.checkIntervalId) {
      clearInterval(this.checkIntervalId);
      this.checkIntervalId = null;
    }

    // Cancelar todas las tareas programadas
    for (const [taskId, timeoutId] of this.scheduledTasks.entries()) {
      clearTimeout(timeoutId);
      logger.info(`🗑️  Tarea ${taskId} cancelada`);
    }
    this.scheduledTasks.clear();

    this.isRunning = false;
    logger.info('🛑 ReservationScheduler detenido');
  }

  /**
   * Programar tareas para reservas futuras (inicio y fin)
   */
  async scheduleUpcomingReservations() {
    try {
      const now = new Date();
      
      // ✅ Usar repository en lugar de Mongoose directamente
      const upcomingReservations = await this.reservationRepository.getUpcoming(now);

      logger.info(`📅 Programando ${upcomingReservations.length} reservas futuras...`);

      for (const reservation of upcomingReservations) {
        const reservationId = reservation.id || reservation._id;
        const cellId = reservation.cellId;
        
        // Programar INICIO de reserva
        if (new Date(reservation.startTime) > now) {
          this.scheduleTask(
            `start-${reservationId}`,
            new Date(reservation.startTime),
            () => this.startReservation(reservationId, cellId)
          );
        }

        // Programar FIN de reserva
        if (new Date(reservation.endTime) > now) {
          this.scheduleTask(
            `end-${reservationId}`,
            new Date(reservation.endTime),
            () => this.endReservation(reservationId, cellId)
          );
        }
      }

      logger.info(`✅ ${this.scheduledTasks.size} tareas programadas`);
    } catch (error) {
      logger.error('❌ Error programando reservas:', error);
    }
  }

  /**
   * Programar una tarea para ejecutarse en una fecha específica
   */
  scheduleTask(taskId, targetDate, callback) {
    const now = new Date();
    const delay = targetDate.getTime() - now.getTime();

    // Si la fecha ya pasó, no programar
    if (delay <= 0) {
      return;
    }

    // Si ya existe una tarea con este ID, cancelarla primero
    if (this.scheduledTasks.has(taskId)) {
      clearTimeout(this.scheduledTasks.get(taskId));
    }

    // Programar la tarea
    const timeoutId = setTimeout(async () => {
      logger.info(`⏰ Ejecutando tarea programada: ${taskId}`);
      await callback();
      this.scheduledTasks.delete(taskId);
    }, delay);

    this.scheduledTasks.set(taskId, timeoutId);
    
    const minutes = Math.round(delay / 60000);
    logger.info(`📌 Tarea ${taskId} programada para ${targetDate.toLocaleString()} (en ${minutes} min)`);
  }

  /**
   * Iniciar una reserva (cambiar celda a 'reservado')
   */
  async startReservation(reservationId, cellId) {
    try {
      logger.info(`🟡 Iniciando reserva ${reservationId} - Celda ${cellId}`);

      // ✅ Usar repository
      const reservation = await this.reservationRepository.getById(reservationId);
      if (!reservation || reservation.status !== 'activa') {
        logger.warn(`⚠️  Reserva ${reservationId} ya no está activa, saltando...`);
        return;
      }

      // ✅ Usar repository para actualizar celda
      await this.parkingCellRepository.upsertByStaticId(
        cellId,
        'reservado',
        {
          reservedBy: reservation.userName || reservation.userEmail,
          startTime: reservation.startTime,
          endTime: reservation.endTime,
          reason: reservation.notes || 'Reserva programada'
        }
      );

      logger.info(`✅ Celda ${cellId} marcada como 'reservado'`);
    } catch (error) {
      logger.error(`❌ Error iniciando reserva ${reservationId}:`, error);
    }
  }

  /**
   * Finalizar una reserva (liberar celda)
   */
  async endReservation(reservationId, cellId) {
    try {
      logger.info(`🔵 Finalizando reserva ${reservationId} - Celda ${cellId}`);

      // ✅ Usar repository
      const reservation = await this.reservationRepository.getById(reservationId);
      if (!reservation) {
        logger.warn(`⚠️  Reserva ${reservationId} no encontrada`);
        return;
      }

      // Si la reserva ya fue completada o cancelada, no hacer nada
      if (reservation.status === 'completada' || reservation.status === 'cancelada') {
        logger.info(`ℹ️  Reserva ${reservationId} ya está ${reservation.status}, saltando...`);
        return;
      }

      // Actualizar estado de la reserva a 'completada'
      await this.reservationRepository.update(reservationId, {
        status: 'completada',
        lastModifiedBy: 'system'
      });

      // ✅ Usar repository para liberar celda
      await this.parkingCellRepository.upsertByStaticId(cellId, 'disponible');

      logger.info(`✅ Reserva ${reservationId} completada y celda ${cellId} liberada`);
    } catch (error) {
      logger.error(`❌ Error finalizando reserva ${reservationId}:`, error);
    }
  }

  /**
   * Verificar y actualizar el estado de todas las reservas
   * Esto se ejecuta periódicamente como respaldo
   */
  async checkAndUpdateReservations() {
    try {
      const now = new Date();
      
      logger.info(`🔄 [${now.toLocaleTimeString()}] Verificando reservas...`);

      // ✅ Usar repository
      const activeReservations = await this.reservationRepository.getActive();

      logger.info(`   📋 Reservas activas encontradas: ${activeReservations.length}`);

      // Actualizar reservas que ya deberían haber terminado
      for (const reservation of activeReservations) {
        const endTime = new Date(reservation.endTime);
        
        if (endTime <= now) {
          logger.info(`   ⏱️  Reserva ${reservation.id} expirada, completando...`);
          await this.endReservation(reservation.id, reservation.cellId);
        }
      }

      // ✅ Usar repository
      const expiredReservations = await this.reservationRepository.getExpired(now);

      logger.info(`   📋 Reservas expiradas encontradas: ${expiredReservations.length}`);

      // Completar reservas expiradas que aún no se han marcado
      for (const reservation of expiredReservations) {
        if (reservation.status === 'activa') {
          logger.info(`   ⏱️  Completando reserva expirada ${reservation.id}`);
          await this.endReservation(reservation.id, reservation.cellId);
        }
      }

      logger.info(`   ✅ Verificación completada\n`);
    } catch (error) {
      logger.error('❌ Error en verificación de reservas:', error);
    }
  }

  /**
   * Programar una nueva reserva (llamado cuando se crea una reserva)
   */
  async scheduleNewReservation(reservation) {
    try {
      const now = new Date();
      const reservationId = reservation.id || reservation._id;
      const cellId = reservation.cellId;
      const startTime = new Date(reservation.startTime);
      const endTime = new Date(reservation.endTime);

      // Programar INICIO si es futuro
      if (startTime > now) {
        this.scheduleTask(
          `start-${reservationId}`,
          startTime,
          () => this.startReservation(reservationId, cellId)
        );
      }

      // Programar FIN si es futuro
      if (endTime > now) {
        this.scheduleTask(
          `end-${reservationId}`,
          endTime,
          () => this.endReservation(reservationId, cellId)
        );
      }

      logger.info(`✅ Reserva ${reservationId} programada correctamente`);
    } catch (error) {
      logger.error(`❌ Error programando nueva reserva:`, error);
    }
  }

  /**
   * Cancelar una reserva (eliminar tareas programadas y liberar celda)
   */
  async cancelReservation(reservationId, cellId, reservationData = null) {
    const startTaskId = `start-${reservationId}`;
    const endTaskId = `end-${reservationId}`;

    // Cancelar tarea de inicio
    if (this.scheduledTasks.has(startTaskId)) {
      clearTimeout(this.scheduledTasks.get(startTaskId));
      this.scheduledTasks.delete(startTaskId);
      logger.info(`🗑️  Tarea de inicio ${startTaskId} cancelada`);
    }

    // Cancelar tarea de fin
    if (this.scheduledTasks.has(endTaskId)) {
      clearTimeout(this.scheduledTasks.get(endTaskId));
      this.scheduledTasks.delete(endTaskId);
      logger.info(`🗑️  Tarea de fin ${endTaskId} cancelada`);
    }

    // Liberar la celda si la reserva ya había comenzado
    if (cellId && reservationData) {
      try {
        const now = new Date();
        const startTime = new Date(reservationData.startTime);
        
        // Si la reserva ya había iniciado (startTime <= now), liberar la celda
        if (startTime <= now) {
          logger.info(`🔓 Liberando celda ${cellId} porque la reserva ya había iniciado`);
          await this.parkingCellRepository.upsertByStaticId(cellId, 'disponible');
          logger.info(`✅ Celda ${cellId} liberada por cancelación`);
        } else {
          logger.info(`ℹ️  Celda ${cellId} no requiere liberación (reserva no había iniciado)`);
        }
      } catch (error) {
        logger.error(`❌ Error liberando celda ${cellId}:`, error);
      }
    }
  }

  /**
   * Reprogramar una reserva (si cambió su horario)
   */
  async rescheduleReservation(reservationId) {
    try {
      // Cancelar tareas existentes
      this.cancelReservation(reservationId);

      // ✅ Usar repository
      const reservation = await this.reservationRepository.getById(reservationId);
      
      if (!reservation) {
        logger.warn(`⚠️  Reserva ${reservationId} no encontrada para reprogramar`);
        return;
      }

      // Programar nuevamente
      await this.scheduleNewReservation(reservation);
      
      logger.info(`✅ Reserva ${reservationId} reprogramada correctamente`);
    } catch (error) {
      logger.error(`❌ Error reprogramando reserva ${reservationId}:`, error);
    }
  }
}

// Crear instancia singleton
const reservationScheduler = new ReservationScheduler();

module.exports = reservationScheduler;
