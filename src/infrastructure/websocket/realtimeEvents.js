const ParkingCell = require('../database/models/ParkingCell');
const User = require('../database/models/User');
const Recommendation = require('../database/models/Recommendation');

class RealtimeEvents {
  constructor(io) {
    this.io = io;
  }

  // Emitir cuando se actualiza una celda específica
  async emitParkingCellUpdated(cellId, updateData) {
    try {
      const cell = await ParkingCell.findById(cellId).lean();
      if (cell && this.io) {
        this.io.emit('parkingCellUpdated', {
          id: cellId,
          data: cell,
          updateData,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('❌ Error emitiendo parkingCellUpdated:', error);
    }
  }

  // Emitir cuando se cambia el estado de una celda
  async emitParkingCellStatusChanged(cellId, oldStatus, newStatus) {
    try {
      const cell = await ParkingCell.findById(cellId).lean();
      if (cell && this.io) {
        this.io.emit('parkingCellStatusChanged', {
          id: cellId,
          oldStatus,
          newStatus,
          data: cell,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('❌ Error emitiendo parkingCellStatusChanged:', error);
    }
  }

  // Emitir cuando se crea una nueva celda
  async emitParkingCellCreated(cellId) {
    try {
      const cell = await ParkingCell.findById(cellId).lean();
      if (cell && this.io) {
        this.io.emit('parkingCellCreated', {
          id: cellId,
          data: cell,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('❌ Error emitiendo parkingCellCreated:', error);
    }
  }

  // Emitir cuando se reserva una celda
  async emitParkingCellReserved(cellId, reservationData) {
    try {
      const cell = await ParkingCell.findById(cellId).lean();
      if (cell && this.io) {
        this.io.emit('parkingCellReserved', {
          id: cellId,
          data: cell,
          reservation: reservationData,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('❌ Error emitiendo parkingCellReserved:', error);
    }
  }

  // Emitir cuando se cancela una reserva
  async emitParkingCellReservationCancelled(cellId) {
    try {
      const cell = await ParkingCell.findById(cellId).lean();
      if (cell && this.io) {
        this.io.emit('parkingCellReservationCancelled', {
          id: cellId,
          data: cell,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('❌ Error emitiendo parkingCellReservationCancelled:', error);
    }
  }

  // Emitir estadísticas actualizadas
  async emitStatisticsUpdated() {
    try {
      const stats = await this.getParkingStatistics();
      if (this.io) {
        this.io.emit('statisticsUpdated', {
          data: stats,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('❌ Error emitiendo statisticsUpdated:', error);
    }
  }

  // Obtener estadísticas de estacionamiento
  async getParkingStatistics() {
    try {
      const total = await ParkingCell.countDocuments();
      const disponible = await ParkingCell.countDocuments({ state: 'disponible' });
      const ocupado = await ParkingCell.countDocuments({ state: 'ocupado' });
      const reservado = await ParkingCell.countDocuments({ state: 'reservado' });
      const inhabilitado = await ParkingCell.countDocuments({ state: 'inhabilitado' });

      return {
        total,
        disponible,
        ocupado,
        reservado,
        inhabilitado,
        ocupancyRate: total > 0 ? ((ocupado + reservado) / total * 100).toFixed(2) : 0
      };
    } catch (error) {
      console.error('❌ Error obteniendo estadísticas:', error);
      return null;
    }
  }

  // Emitir notificación general
  emitNotification(type, message, data = null) {
    if (this.io) {
      this.io.emit('notification', {
        type,
        message,
        data,
        timestamp: new Date().toISOString()
      });
    }
  }

  // Emitir alerta de sistema
  emitSystemAlert(level, message, data = null) {
    if (this.io) {
      this.io.emit('systemAlert', {
        level, // 'info', 'warning', 'error', 'critical'
        message,
        data,
        timestamp: new Date().toISOString()
      });
    }
  }

  // ========== EVENTOS DE RESERVAS (REALTIME) ==========

  // Emitir cuando se crea una nueva reserva
  emitReservationCreated(reservation) {
    if (this.io) {
      console.log('📡 Emitiendo reservationCreated:', reservation._id);
      this.io.emit('reservationCreated', {
        data: reservation,
        timestamp: new Date().toISOString()
      });
    }
  }

  // Emitir cuando se actualiza una reserva
  emitReservationUpdated(reservation) {
    if (this.io) {
      console.log('📡 Emitiendo reservationUpdated:', reservation._id);
      this.io.emit('reservationUpdated', {
        data: reservation,
        timestamp: new Date().toISOString()
      });
    }
  }

  // Emitir cuando se cancela una reserva
  emitReservationCancelled(reservation) {
    if (this.io) {
      console.log('📡 Emitiendo reservationCancelled:', reservation._id);
      this.io.emit('reservationCancelled', {
        data: reservation,
        timestamp: new Date().toISOString()
      });
    }
  }

  // Emitir cuando se completa una reserva
  emitReservationCompleted(reservation) {
    if (this.io) {
      console.log('📡 Emitiendo reservationCompleted:', reservation._id);
      this.io.emit('reservationCompleted', {
        data: reservation,
        timestamp: new Date().toISOString()
      });
    }
  }

  // Emitir cuando se elimina una reserva
  emitReservationDeleted(reservationId) {
    if (this.io) {
      console.log('📡 Emitiendo reservationDeleted:', reservationId);
      this.io.emit('reservationDeleted', {
        id: reservationId,
        timestamp: new Date().toISOString()
      });
    }
  }

  // Emitir cuando se actualizan las estadísticas de reservas
  async emitReservationStatsUpdated() {
    try {
      // Las estadísticas se recalcularán en el cliente al recibir este evento
      if (this.io) {
        console.log('📡 Emitiendo reservationStatsUpdated');
        this.io.emit('reservationStatsUpdated', {
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('❌ Error emitiendo reservationStatsUpdated:', error);
    }
  }

  // ========== EVENTOS DE USUARIOS (REALTIME) ==========

  // Emitir cuando se crea un nuevo usuario
  emitUserCreated(user) {
    if (this.io) {
      console.log('📡 Emitiendo userCreated:', user._id);
      this.io.emit('userCreated', {
        data: user,
        timestamp: new Date().toISOString()
      });
    }
  }

  // Emitir cuando se actualiza un usuario
  emitUserUpdated(user) {
    if (this.io) {
      console.log('📡 Emitiendo userUpdated:', user._id);
      this.io.emit('userUpdated', {
        data: user,
        timestamp: new Date().toISOString()
      });
    }
  }

  // Emitir cuando se elimina un usuario
  emitUserDeleted(userId) {
    if (this.io) {
      console.log('📡 Emitiendo userDeleted:', userId);
      this.io.emit('userDeleted', {
        id: userId,
        timestamp: new Date().toISOString()
      });
    }
  }

  // Emitir cuando se cambia el estado de un usuario (activar/desactivar)
  emitUserStatusChanged(user) {
    if (this.io) {
      console.log('📡 Emitiendo userStatusChanged:', user._id, user.isActive);
      this.io.emit('userStatusChanged', {
        data: user,
        timestamp: new Date().toISOString()
      });
    }
  }

  // Emitir cuando se actualizan las estadísticas de usuarios
  async emitUserStatsUpdated() {
    try {
      if (this.io) {
        console.log('📡 Emitiendo userStatsUpdated');
        this.io.emit('userStatsUpdated', {
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('❌ Error emitiendo userStatsUpdated:', error);
    }
  }

  // ========== EVENTOS DE AUDITORÍA (REALTIME) ==========

  // Emitir cuando se crea un nuevo log de auditoría
  emitAuditLogCreated(auditLog) {
    if (this.io) {
      console.log('📡 Emitiendo auditLogCreated:', auditLog._id);
      this.io.emit('auditLogCreated', {
        data: auditLog,
        timestamp: new Date().toISOString()
      });
    }
  }

  // Emitir cuando se actualizan las estadísticas de auditoría
  async emitAuditStatsUpdated() {
    try {
      if (this.io) {
        console.log('📡 Emitiendo auditStatsUpdated');
        this.io.emit('auditStatsUpdated', {
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('❌ Error emitiendo auditStatsUpdated:', error);
    }
  }

  // ========== EVENTOS DE REPORTES (REALTIME) ==========

  // Emitir cuando se actualizan los KPIs
  emitKPIsUpdated() {
    if (this.io) {
      console.log('📡 Emitiendo kpisUpdated');
      this.io.emit('kpisUpdated', {
        timestamp: new Date().toISOString()
      });
    }
  }

  // Emitir cuando se actualizan las métricas en tiempo real
  emitMetricsUpdated(metrics) {
    if (this.io) {
      console.log('📡 Emitiendo metricsUpdated');
      this.io.emit('metricsUpdated', {
        data: metrics,
        timestamp: new Date().toISOString()
      });
    }
  }

  // Emitir cuando se actualiza el estado del sistema
  emitSystemStatusUpdated() {
    if (this.io) {
      console.log('📡 Emitiendo systemStatusUpdated');
      this.io.emit('systemStatusUpdated', {
        timestamp: new Date().toISOString()
      });
    }
  }

  // Emitir cuando se crea una nueva alerta
  emitAlertCreated(alert) {
    if (this.io) {
      console.log('📡 Emitiendo alertCreated:', alert.id);
      this.io.emit('alertCreated', {
        data: alert,
        timestamp: new Date().toISOString()
      });
    }
  }

  // Emitir cuando se actualiza una configuración de reporte
  emitReportConfigUpdated(config) {
    if (this.io) {
      console.log('📡 Emitiendo reportConfigUpdated');
      this.io.emit('reportConfigUpdated', {
        data: config,
        timestamp: new Date().toISOString()
      });
    }
  }

  // === EVENTOS DE ROLES ===

  // Emitir cuando se crea un rol
  emitRoleCreated(role) {
    if (this.io) {
      console.log('📡 Emitiendo roleCreated:', role._id);
      this.io.emit('roleCreated', {
        data: role,
        timestamp: new Date().toISOString()
      });
    }
  }

  // Emitir cuando se actualiza un rol
  emitRoleUpdated(role) {
    if (this.io) {
      console.log('📡 Emitiendo roleUpdated:', role._id);
      this.io.emit('roleUpdated', {
        data: role,
        timestamp: new Date().toISOString()
      });
    }
  }

  // Emitir cuando se eliminan un rol
  emitRoleDeleted(roleId) {
    if (this.io) {
      console.log('📡 Emitiendo roleDeleted:', roleId);
      this.io.emit('roleDeleted', {
        roleId,
        timestamp: new Date().toISOString()
      });
    }
  }

  // Emitir cuando se cambia el estado de un rol
  emitRoleStatusChanged(role) {
    if (this.io) {
      console.log('📡 Emitiendo roleStatusChanged:', role._id);
      this.io.emit('roleStatusChanged', {
        data: role,
        timestamp: new Date().toISOString()
      });
    }
  }

  // Emitir cuando se actualizan estadísticas de roles
  emitRoleStatsUpdated(stats) {
    if (this.io) {
      console.log('📡 Emitiendo roleStatsUpdated');
      this.io.emit('roleStatsUpdated', {
        data: stats,
        timestamp: new Date().toISOString()
      });
    }
  }
}

module.exports = RealtimeEvents;



