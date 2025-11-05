const Reservation = require('../database/models/Reservation');
const ParkingCell = require('../database/models/ParkingCell');
const ReservationMapper = require('../../core/services/mapping/reservationMapper');
const mongoService = require('../database/mongoService');

class ReservationRepository {
  constructor(io = null) {
    this.io = io;
  }

  /**
   * Ejecutar operación con transacción (si está disponible)
   * @param {Function} callback - Función que recibe la sesión
   * @returns {Promise<any>}
   */
  async withTransaction(callback) {
    // Si MongoDB soporta transacciones, usarlas
    if (mongoService.supportsTransactions()) {
      return await mongoService.withTransaction(callback);
    }
    
    // Si no soporta transacciones, ejecutar directamente sin sesión
    return await callback(null);
  }

  /**
   * Helper: Populate celda manualmente usando idStatic
   */
  async populateCellData(reservation) {
    try {
      const cell = await ParkingCell.findOne({ idStatic: reservation.cellId })
        .select('idStatic location status')
        .lean();
      return {
        ...reservation,
        cell: cell || null
      };
    } catch (error) {
      return reservation;
    }
  }

  /**
   * Helper: Populate múltiples reservas
   */
  async populateMultipleCells(reservations) {
    return Promise.all(
      reservations.map(reservation => this.populateCellData(reservation))
    );
  }

  async getAll(filters = {}) {
    try {
      const query = {};
      
      // Aplicar filtros
      if (filters.status) {
        query.status = filters.status;
      }
      if (filters.priority) {
        query.priority = filters.priority;
      }
      if (filters.userId) {
        query.userId = filters.userId;
      }
      if (filters.cellId) {
        query.cellId = filters.cellId;
      }
      if (filters.dateFrom || filters.dateTo) {
        query.startTime = {};
        if (filters.dateFrom) {
          query.startTime.$gte = new Date(filters.dateFrom);
        }
        if (filters.dateTo) {
          query.startTime.$lte = new Date(filters.dateTo);
        }
      }
      if (filters.search) {
        query.$or = [
          { userName: { $regex: filters.search, $options: 'i' } },
          { userEmail: { $regex: filters.search, $options: 'i' } },
          { cellId: { $regex: filters.search, $options: 'i' } },
          { cellLocation: { $regex: filters.search, $options: 'i' } }
        ];
      }

      const reservations = await Reservation.find(query)
        .sort({ createdDate: -1 })
        .lean();

      // ⚡ Populate manual: buscar celdas por idStatic
      const reservationsWithCells = await this.populateMultipleCells(reservations);
      return reservationsWithCells.map(reservation => ReservationMapper.toDomain(reservation));
    } catch (error) {
      throw new Error(`Error obteniendo reservas: ${error.message}`);
    }
  }

  async getById(id) {
    try {
      const reservation = await Reservation.findById(id).lean();
      if (!reservation) return null;

      // ⚡ Populate manual: buscar celda por idStatic
      const reservationWithCell = await this.populateCellData(reservation);
      return ReservationMapper.toDomain(reservationWithCell);
    } catch (error) {
      throw new Error(`Error obteniendo reserva por ID: ${error.message}`);
    }
  }

  /**
   * Buscar reservas con query personalizado (sin mapeo)
   * @param {Object} query - Query de MongoDB
   * @returns {Promise<Array>}
   */
  async find(query) {
    try {
      const reservations = await Reservation.find(query).lean();
      return reservations;
    } catch (error) {
      throw new Error(`Error buscando reservas: ${error.message}`);
    }
  }

  async create(reservationData) {
    try {
      const mappedData = ReservationMapper.toDatabase(reservationData);
      const reservation = new Reservation(mappedData);
      const savedReservation = await reservation.save();
      return ReservationMapper.toDomain(savedReservation.toObject());
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('Ya existe una reserva con estos datos');
      }
      throw new Error(`Error creando reserva: ${error.message}`);
    }
  }

  /**
   * Crear reserva con actualización de celda (transaccional si está disponible)
   * @param {Object} reservationData - Datos de la reserva
   * @param {Object} cellUpdate - Datos para actualizar la celda (opcional)
   * @returns {Promise<Object>} - Reserva creada
   */
  async createWithCellUpdate(reservationData, cellUpdate = null) {
    return await this.withTransaction(async (session) => {
      // 1. Crear la reserva
      const mappedData = ReservationMapper.toDatabase(reservationData);
      
      let savedReservation;
      if (session) {
        // Con transacción (replica set)
        const [reservation] = await Reservation.create([mappedData], { session });
        savedReservation = reservation;
      } else {
        // Sin transacción (standalone)
        const reservation = new Reservation(mappedData);
        savedReservation = await reservation.save();
      }

      // 2. Actualizar celda si se proporcionó
      if (cellUpdate && cellUpdate.cellId) {
        const updateOptions = session ? { session, new: true } : { new: true };
        
        const cellUpdateResult = await ParkingCell.findOneAndUpdate(
          { idStatic: cellUpdate.cellId },
          {
            state: cellUpdate.state || 'reservado',
            reservationDetails: cellUpdate.reservationDetails,
            lastModifiedBy: cellUpdate.lastModifiedBy || 'system',
            lastModifiedDate: new Date()
          },
          updateOptions
        );

        if (!cellUpdateResult) {
          throw new Error(`Celda ${cellUpdate.cellId} no encontrada`);
        }
      }

      // 3. Retornar reserva en formato de dominio
      return ReservationMapper.toDomain(savedReservation.toObject ? savedReservation.toObject() : savedReservation);
    });
  }

  async update(id, updateData) {
    try {
      const mappedData = ReservationMapper.toUpdateData(updateData);
      const reservation = await Reservation.findByIdAndUpdate(
        id,
        { $set: mappedData },
        { new: true, runValidators: true }
      ).lean();

      if (!reservation) {
        throw new Error('Reserva no encontrada');
      }

      return ReservationMapper.toDomain(reservation);
    } catch (error) {
      throw new Error(`Error actualizando reserva: ${error.message}`);
    }
  }

  async delete(id) {
    try {
      const reservation = await Reservation.findByIdAndDelete(id);
      if (!reservation) {
        throw new Error('Reserva no encontrada');
      }
      return true;
    } catch (error) {
      throw new Error(`Error eliminando reserva: ${error.message}`);
    }
  }

  async getByUserId(userId) {
    try {
      const reservations = await Reservation.find({ userId })
        .sort({ createdDate: -1 })
        .lean();

      const reservationsWithCells = await this.populateMultipleCells(reservations);
      return reservationsWithCells.map(reservation => ReservationMapper.toDomain(reservation));
    } catch (error) {
      throw new Error(`Error obteniendo reservas del usuario: ${error.message}`);
    }
  }

  async getByCellId(cellId) {
    try {
      const reservations = await Reservation.find({ cellId })
        .sort({ createdDate: -1 })
        .lean();

      const reservationsWithCells = await this.populateMultipleCells(reservations);
      return reservationsWithCells.map(reservation => ReservationMapper.toDomain(reservation));
    } catch (error) {
      throw new Error(`Error obteniendo reservas de la celda: ${error.message}`);
    }
  }

  async getActiveReservations() {
    try {
      const reservations = await Reservation.find({ status: 'activa' })
        .sort({ startTime: 1 })
        .lean();

      const reservationsWithCells = await this.populateMultipleCells(reservations);
      return reservationsWithCells.map(reservation => ReservationMapper.toDomain(reservation));
    } catch (error) {
      throw new Error(`Error obteniendo reservas activas: ${error.message}`);
    }
  }

  /**
   * Obtener reservas activas (alias para getActiveReservations)
   */
  async getActive() {
    return await this.getActiveReservations();
  }

  /**
   * Obtener reservas futuras (para scheduling)
   */
  async getUpcoming(currentDate) {
    try {
      const reservations = await Reservation.find({
        status: 'activa',
        $or: [
          { startTime: { $gt: currentDate } },  // Aún no ha iniciado
          { endTime: { $gt: currentDate } }     // Aún no ha terminado
        ]
      })
        .sort({ startTime: 1 })
        .lean();

      const reservationsWithCells = await this.populateMultipleCells(reservations);
      return reservationsWithCells.map(reservation => ReservationMapper.toDomain(reservation));
    } catch (error) {
      throw new Error(`Error obteniendo reservas futuras: ${error.message}`);
    }
  }

  /**
   * Obtener reservas expiradas que aún están activas
   */
  async getExpired(currentDate) {
    try {
      const reservations = await Reservation.find({
        status: 'activa',
        endTime: { $lte: currentDate }
      })
        .sort({ endTime: 1 })
        .lean();

      const reservationsWithCells = await this.populateMultipleCells(reservations);
      return reservationsWithCells.map(reservation => ReservationMapper.toDomain(reservation));
    } catch (error) {
      throw new Error(`Error obteniendo reservas expiradas: ${error.message}`);
    }
  }

  async getReservationsByDateRange(startDate, endDate) {
    try {
      const reservations = await Reservation.find({
        startTime: { $gte: new Date(startDate) },
        endTime: { $lte: new Date(endDate) }
      })
        .lean();

      const reservationsWithCells = await this.populateMultipleCells(reservations);
      return reservationsWithCells.map(reservation => ReservationMapper.toDomain(reservation));
    } catch (error) {
      throw new Error(`Error obteniendo reservas por rango de fechas: ${error.message}`);
    }
  }

  async checkAvailability(cellId, startTime, endTime, excludeId = null) {
    try {
      const query = {
        cellId,
        status: 'activa',
        $or: [
          {
            startTime: { $lt: new Date(endTime) },
            endTime: { $gt: new Date(startTime) }
          }
        ]
      };

      if (excludeId) {
        query._id = { $ne: excludeId };
      }

      const conflictingReservations = await Reservation.find(query).lean();
      return conflictingReservations.length === 0;
    } catch (error) {
      throw new Error(`Error verificando disponibilidad: ${error.message}`);
    }
  }

  async getStats() {
    try {
      const now = new Date();
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const startOfWeek = new Date(now.getTime() - (now.getDay() * 24 * 60 * 60 * 1000));

      const [
        total,
        activas,
        completadas,
        canceladas,
        expiradas,
        hoy,
        estaSemana
      ] = await Promise.all([
        Reservation.countDocuments(),
        Reservation.countDocuments({ status: 'activa' }),
        Reservation.countDocuments({ status: 'completada' }),
        Reservation.countDocuments({ status: 'cancelada' }),
        Reservation.countDocuments({ status: 'expirada' }),
        Reservation.countDocuments({
          startTime: { $gte: startOfDay },
          endTime: { $lt: new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000) }
        }),
        Reservation.countDocuments({
          startTime: { $gte: startOfWeek }
        })
      ]);

      return {
        total,
        activa: activas, // Frontend espera 'activa' (singular)
        completada: completadas, // Frontend espera 'completada' (singular)
        cancelada: canceladas, // Frontend espera 'cancelada' (singular)
        expirada: expiradas, // Frontend espera 'expirada' (singular)
        today: hoy, // Frontend espera 'today' (inglés)
        thisWeek: estaSemana // Frontend espera 'thisWeek' (inglés)
      };
    } catch (error) {
      throw new Error(`Error obteniendo estadísticas: ${error.message}`);
    }
  }

  async cancelReservation(id) {
    try {
      const reservation = await Reservation.findByIdAndUpdate(
        id,
        { 
          $set: { 
            status: 'cancelada',
            lastModifiedDate: new Date()
          }
        },
        { new: true, runValidators: true }
      ).lean();

      if (!reservation) {
        throw new Error('Reserva no encontrada');
      }

      return ReservationMapper.toDomain(reservation);
    } catch (error) {
      throw new Error(`Error cancelando reserva: ${error.message}`);
    }
  }

  async completeReservation(id) {
    try {
      const reservation = await Reservation.findByIdAndUpdate(
        id,
        { 
          $set: { 
            status: 'completada',
            lastModifiedDate: new Date()
          }
        },
        { new: true, runValidators: true }
      ).lean();

      if (!reservation) {
        throw new Error('Reserva no encontrada');
      }

      return ReservationMapper.toDomain(reservation);
    } catch (error) {
      throw new Error(`Error completando reserva: ${error.message}`);
    }
  }

  /**
   * Obtener reservas por rango de fechas
   * @param {Date} startDate 
   * @param {Date} endDate 
   * @returns {Promise<Array>}
   */
  async getByDateRange(startDate, endDate) {
    try {
      const reservations = await Reservation.find({
        $or: [
          // Reservas que empiezan en el rango
          { startTime: { $gte: startDate, $lte: endDate } },
          // Reservas que terminan en el rango
          { endTime: { $gte: startDate, $lte: endDate } },
          // Reservas que cubren todo el rango
          { 
            startTime: { $lte: startDate }, 
            endTime: { $gte: endDate } 
          }
        ]
      }).lean();
      
      return reservations.map(r => ReservationMapper.toDomain(r));
    } catch (error) {
      throw new Error(`Error obteniendo reservas por rango de fechas: ${error.message}`);
    }
  }

  /**
   * Calcular ocupación en tiempo real día por día
   * @param {Date} fechaInicio
   * @param {Date} fechaFin
   * @param {Array} celdas - Celdas del parqueadero
   * @param {number} totalCeldas
   * @param {Date} hoy
   * @returns {Promise<Array>} Array de {dia, ocupacion, reservas, timestamp}
   */
  async calculateOccupancyByDay(fechaInicio, fechaFin, celdas, totalCeldas, hoy) {
    try {
      const datosOcupacion = [];
      
      // Obtener todas las reservas del rango
      const reservasRango = await Reservation.find({
        startTime: { $gte: fechaInicio, $lte: fechaFin }
      }).lean();
      
      const diasDiferencia = Math.min(Math.ceil((fechaFin - fechaInicio) / (1000 * 60 * 60 * 24)), 90);
      
      for (let i = 0; i <= diasDiferencia; i++) {
        const diaActual = new Date(fechaInicio);
        diaActual.setDate(diaActual.getDate() + i);
        diaActual.setHours(0, 0, 0, 0);
        
        const finDia = new Date(diaActual);
        finDia.setHours(23, 59, 59, 999);
        
        let ocupacion;
        let reservasDelDia = 0;
        
        if (diaActual.toDateString() === hoy.toDateString()) {
          // Si es hoy, usar datos actuales de celdas
          const celdasOcupadas = celdas.filter(celda => celda.state === 'ocupado').length;
          ocupacion = totalCeldas > 0 ? Math.round((celdasOcupadas / totalCeldas) * 100) : 0;
          reservasDelDia = celdasOcupadas;
        } else if (diaActual > hoy) {
          // Días futuros = 0
          ocupacion = 0;
          reservasDelDia = 0;
        } else {
          // Días pasados: contar reservas reales
          const reservasEseDia = reservasRango.filter(reserva => {
            const inicioReserva = new Date(reserva.startTime);
            const finReserva = new Date(reserva.endTime);
            return inicioReserva <= finDia && finReserva >= diaActual;
          });
          
          reservasDelDia = reservasEseDia.length;
          ocupacion = totalCeldas > 0 ? Math.round((reservasDelDia / totalCeldas) * 100) : 0;
        }
        
        datosOcupacion.push({
          dia: diaActual.toISOString().split('T')[0],
          ocupacion,
          reservas: reservasDelDia,
          timestamp: diaActual.toISOString()
        });
      }
      
      return datosOcupacion;
    } catch (error) {
      throw new Error(`Error calculando ocupación por día: ${error.message}`);
    }
  }
}

module.exports = ReservationRepository;



