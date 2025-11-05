const reservationScheduler = require('../../../../reservationScheduler');
const reservationEmailService = require('../../../../reservationEmailService');

class CreateReservationHandler {
  constructor(reservationRepository) {
    this.reservationRepository = reservationRepository;
  }

  async handle(command) {
    // Validar comando
    const validationErrors = command.validate();
    if (validationErrors.length > 0) {
      throw new Error(`Errores de validación: ${validationErrors.join(', ')}`);
    }

    // Detectar si es una reserva simple o múltiple
    const cellIds = command.cellIds || (command.cellId ? [command.cellId] : []);
    
    if (cellIds.length === 0) {
      throw new Error('Debe especificar al menos una celda');
    }

    // Si es una sola celda, usar el flujo transaccional
    if (cellIds.length === 1) {
      const cellId = cellIds[0];
      return await this.createSingleReservation(command, cellId);
    }

    // Si son múltiples celdas, crear múltiples reservas
    return await this.createMultipleReservations(command, cellIds);
  }

  /**
   * Crear una reserva simple (con transacción automática si está disponible)
   */
  async createSingleReservation(command, cellId) {
    const startDate = new Date(command.startTime);
    const now = new Date();
    const isImmediateReservation = startDate <= now;
    
    // 1. Verificar disponibilidad
    const isAvailable = await this.reservationRepository.checkAvailability(
      cellId,
      command.startTime,
      command.endTime
    );

    if (!isAvailable) {
      throw new Error('Celda no disponible en el horario solicitado');
    }

    // 2. Preparar datos de la reserva
    const reservationData = {
      userId: command.userId,
      userName: command.userName,
      userEmail: command.userEmail,
      userPhone: command.userPhone,
      cellId: cellId,
      cellLocation: command.cellLocation || cellId,
      startTime: command.startTime,
      endTime: command.endTime,
      priority: command.priority,
      notes: command.notes,
      createdBy: command.createdBy,
      lastModifiedBy: command.createdBy
    };

    // 3. Preparar actualización de celda (solo si es inmediata)
    const cellUpdate = isImmediateReservation ? {
      cellId: cellId,
      state: 'reservado',
      reservationDetails: {
        reservedBy: command.userName || command.userEmail,
        startTime: command.startTime,
        endTime: command.endTime,
        reason: command.notes || 'Reserva del usuario'
      },
      lastModifiedBy: command.createdBy || 'system'
    } : null;

    // 4. Crear reserva (con transacción automática si está disponible)
    // El repository maneja la transacción internamente
    const reservation = await this.reservationRepository.createWithCellUpdate(
      reservationData,
      cellUpdate
    );

    console.log(`✅ Reserva creada exitosamente: ${reservation.id}`);
    if (isImmediateReservation) {
      console.log(`✅ Celda ${cellId} actualizada a estado 'reservado'`);
    }

    // 5. POST-CREACIÓN: Programar scheduler y enviar email
    // Estos NO están en la transacción (no críticos)
    if (!isImmediateReservation) {
      console.log(`ℹ️  Celda ${cellId} se actualizará automáticamente cuando inicie la reserva`);
      await reservationScheduler.scheduleNewReservation(reservation);
    }

    // Enviar email (opcional, no crítico)
    this.sendEmailSilently(reservation);

    return reservation;
  }

  /**
   * Crear múltiples reservas (una por celda)
   */
  async createMultipleReservations(command, cellIds) {
    const results = [];
    const errors = [];
    let successCount = 0;
    let failCount = 0;
    
    const startDate = new Date(command.startTime);
    const now = new Date();

    // Verificar disponibilidad de todas las celdas primero
    for (const cellId of cellIds) {
      try {
        const isAvailable = await this.reservationRepository.checkAvailability(
          cellId,
          command.startTime,
          command.endTime
        );

        if (!isAvailable) {
          errors.push({
            cellId,
            success: false,
            error: 'Celda no disponible en el horario solicitado'
          });
          failCount++;
        }
      } catch (error) {
        errors.push({
          cellId,
          success: false,
          error: error.message
        });
        failCount++;
      }
    }

    // Crear reservas para las celdas disponibles
    for (const cellId of cellIds) {
      // Si ya tenemos un error para esta celda, saltarla
      if (errors.some(e => e.cellId === cellId)) {
        continue;
      }

      try {
        // Usar el método transaccional para cada reserva individual
        const reservation = await this.createSingleReservation(command, cellId);
        
        results.push({
          cellId,
          success: true,
          reservationId: reservation.id,
          reservation
        });
        successCount++;
      } catch (error) {
        results.push({
          cellId,
          success: false,
          error: error.message
        });
        failCount++;
      }
    }

    // Combinar todos los resultados
    const allResults = [...results, ...errors];

    // Retornar respuesta consolidada
    return {
      success: successCount > 0,
      created: successCount,
      failed: failCount,
      total: cellIds.length,
      results: allResults
    };
  }

  /**
   * Enviar email de confirmación sin lanzar errores
   */
  sendEmailSilently(reservation) {
    try {
      if (reservationEmailService && typeof reservationEmailService.sendReservationConfirmation === 'function') {
        reservationEmailService.sendReservationConfirmation(reservation)
          .catch(err => console.log('⚠️ No se pudo enviar email de confirmación:', err.message));
      }
    } catch (emailError) {
      console.log('⚠️ No se pudo enviar email de confirmación:', emailError.message);
    }
  }
}

module.exports = CreateReservationHandler;
