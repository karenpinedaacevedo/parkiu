const logger = require('../utils/logger');

class DailyStatsService {
  constructor(
    dailyStatsRepository = null,
    reservationRepository = null,
    userRepository = null,
    parkingCellRepository = null
  ) {
    this.dailyStatsRepository = dailyStatsRepository;
    this.reservationRepository = reservationRepository;
    this.userRepository = userRepository;
    this.parkingCellRepository = parkingCellRepository;
  }

  /**
   * Inyectar repositories (para lazy initialization)
   */
  setRepositories(
    dailyStatsRepository,
    reservationRepository,
    userRepository,
    parkingCellRepository
  ) {
    this.dailyStatsRepository = dailyStatsRepository;
    this.reservationRepository = reservationRepository;
    this.userRepository = userRepository;
    this.parkingCellRepository = parkingCellRepository;
  }

  /**
   * Calcula y guarda las estadísticas de un día específico
   * @param {Date} fecha - Fecha para la cual calcular las estadísticas
   * @returns {Promise<Object>} - Estadísticas calculadas
   */
  async calculateDailyStats(fecha) {
    try {
      if (!this.dailyStatsRepository) {
        throw new Error('DailyStatsService: repositories no configurados');
      }

      const inicioDia = new Date(fecha);
      inicioDia.setHours(0, 0, 0, 0);
      
      const finDia = new Date(fecha);
      finDia.setHours(23, 59, 59, 999);
      
      logger.info(`📊 Calculando estadísticas para ${inicioDia.toDateString()}`);
      
      // ✅ Usar repositories en lugar de modelos directos
      const [reservas, usuarios, celdas] = await Promise.all([
        this.reservationRepository.getReservationsByDateRange(inicioDia, finDia),
        this.userRepository.getCreatedBefore(finDia),
        this.parkingCellRepository.getAll()
      ]);
      
      // Registros (simplificado - basado en reservas si no hay historicalRecords)
      const registros = reservas.map(r => ({
        timestamp: r.startTime || r.createdAt,
        userId: r.userId,
        action: r.status || 'reserva'
      }));
      
      const totalCeldas = celdas.length;
      
      // ===== CALCULAR OCUPACIÓN =====
      const ocupacionPorHora = [];
      for (let hora = 0; hora < 24; hora++) {
        const horaInicio = new Date(inicioDia);
        horaInicio.setHours(hora, 0, 0, 0);
        const horaFin = new Date(inicioDia);
        horaFin.setHours(hora, 59, 59, 999);
        
        const reservasEnHora = reservas.filter(reserva => {
          const inicioReserva = new Date(reserva.startTime);
          const finReserva = new Date(reserva.endTime);
          return inicioReserva <= horaFin && finReserva >= horaInicio;
        });
        
        const ocupacion = totalCeldas > 0 
          ? Math.round((reservasEnHora.length / totalCeldas) * 100) 
          : 0;
        
        ocupacionPorHora.push(ocupacion);
      }
      
      const ocupacionPromedio = Math.round(
        ocupacionPorHora.reduce((sum, ocu) => sum + ocu, 0) / 24
      );
      const ocupacionPico = Math.max(...ocupacionPorHora);
      const ocupacionValle = Math.min(...ocupacionPorHora);
      
      // Identificar horas pico (ocupación > 80% del máximo)
      const umbralPico = ocupacionPico * 0.8;
      const horasPico = ocupacionPorHora
        .map((ocu, hora) => ocu >= umbralPico ? hora : null)
        .filter(h => h !== null);
      
      // ===== CALCULAR USUARIOS =====
      const usuariosNuevos = usuarios.filter(user => {
        const userDate = new Date(user.createdDate || user.createdAt);
        return userDate >= inicioDia && userDate <= finDia;
      }).length;
      
      const usuariosActivos = usuarios.filter(user => {
        // Usuario activo si tiene alguna reserva ese día
        const userId = user.id || user._id;
        return reservas.some(res => {
          const resUserId = res.userId || res.user_id;
          return resUserId && resUserId.toString() === userId.toString();
        });
      }).length;
      
      // ===== CALCULAR RESERVAS =====
      const reservasCompletadas = reservas.filter(r => r.status === 'completed' || r.status === 'completada').length;
      const reservasCanceladas = reservas.filter(r => r.status === 'cancelled' || r.status === 'cancelada').length;
      const reservasEnProgreso = reservas.filter(r => r.status === 'active' || r.status === 'activa' || r.status === 'pending').length;
      
      const tasaCompletitud = reservas.length > 0
        ? Math.round((reservasCompletadas / reservas.length) * 100)
        : 0;
      
      // ===== CALCULAR ANÁLISIS DE COMPORTAMIENTO =====
      // Patrones por hora
      const patronesHora = Array.from({ length: 24 }, (_, hora) => {
        const registrosHora = registros.filter(r => {
          const horaRegistro = new Date(r.timestamp).getHours();
          return horaRegistro === hora;
        });
        
        const usuariosUnicos = new Set(registrosHora.map(r => {
          const userId = r.userId || r.user_id;
          return userId ? userId.toString() : null;
        }).filter(id => id !== null)).size;
        
        return {
          hora,
          usuarios: usuariosUnicos,
          registros: registrosHora.length
        };
      });
      
      // Zonas de uso (simplificado - basado en registros)
      const zonasMap = {};
      registros.forEach(r => {
        const zona = r.action || 'general';
        zonasMap[zona] = (zonasMap[zona] || 0) + 1;
      });
      
      const zonas = Object.entries(zonasMap).map(([zona, count]) => ({
        zona,
        usuarios: count
      }));
      
      // Frecuencia de uso
      const usuariosConRegistros = {};
      registros.forEach(r => {
        const userId = r.userId || r.user_id;
        if (userId) {
          const uid = userId.toString();
          usuariosConRegistros[uid] = (usuariosConRegistros[uid] || 0) + 1;
        }
      });
      
      const frecuenciaRangos = {
        'Baja (1-5)': 0,
        'Media (6-15)': 0,
        'Alta (16-30)': 0,
        'Muy Alta (>30)': 0
      };
      
      Object.values(usuariosConRegistros).forEach(count => {
        if (count <= 5) frecuenciaRangos['Baja (1-5)']++;
        else if (count <= 15) frecuenciaRangos['Media (6-15)']++;
        else if (count <= 30) frecuenciaRangos['Alta (16-30)']++;
        else frecuenciaRangos['Muy Alta (>30)']++;
      });
      
      const frecuencia = Object.entries(frecuenciaRangos).map(([rango, usuarios]) => ({
        rango,
        usuarios
      }));
      
      // ===== CALCULAR ANÁLISIS OPERACIONAL =====
      // Distribución de reservas por hora
      const distribucionHora = Array.from({ length: 24 }, (_, hora) => {
        const reservasHora = reservas.filter(r => {
          const horaInicio = new Date(r.startTime).getHours();
          return horaInicio === hora;
        });
        
        return {
          hora,
          reservas: reservasHora.length
        };
      });
      
      // Cancelaciones por motivo
      const cancelacionesMap = {};
      reservas.filter(r => r.status === 'cancelled' || r.status === 'cancelada').forEach(r => {
        const motivo = r.cancellationReason || 'Sin especificar';
        cancelacionesMap[motivo] = (cancelacionesMap[motivo] || 0) + 1;
      });
      
      const cancelaciones = Object.entries(cancelacionesMap).map(([motivo, cantidad]) => ({
        motivo,
        cantidad
      }));
      
      // Tiempo promedio de reserva (en minutos)
      const tiemposReserva = reservas
        .filter(r => r.startTime && r.endTime)
        .map(r => {
          const inicio = new Date(r.startTime);
          const fin = new Date(r.endTime);
          return (fin - inicio) / (1000 * 60); // minutos
        });
      
      const tiempoPromedioReserva = tiemposReserva.length > 0
        ? Math.round(tiemposReserva.reduce((sum, t) => sum + t, 0) / tiemposReserva.length)
        : 0;
      
      // Celdas más usadas
      const celdasUsadasMap = {};
      reservas.forEach(r => {
        if (r.cellId) {
          const cellId = r.cellId.toString();
          celdasUsadasMap[cellId] = (celdasUsadasMap[cellId] || 0) + 1;
        }
      });
      
      const celdasMasUsadas = Object.entries(celdasUsadasMap)
        .map(([cellId, reservas]) => {
          const celda = celdas.find(c => {
            const celdaId = c.id || c._id || c.idStatic;
            return celdaId && celdaId.toString() === cellId;
          });
          return {
            cellId,
            location: celda ? (celda.location || 'Desconocida') : 'Desconocida',
            reservas
          };
        })
        .sort((a, b) => b.reservas - a.reservas)
        .slice(0, 10); // Top 10
      
      // ===== CONSTRUIR OBJETO DE ESTADÍSTICAS =====
      const stats = {
        fecha: inicioDia,
        ocupacion: {
          promedio: ocupacionPromedio,
          pico: ocupacionPico,
          valle: ocupacionValle,
          totalReservas: reservas.length
        },
        usuarios: {
          nuevos: usuariosNuevos,
          activos: usuariosActivos,
          totalRegistrados: usuarios.length
        },
        reservas: {
          totales: reservas.length,
          completadas: reservasCompletadas,
          canceladas: reservasCanceladas,
          enProgreso: reservasEnProgreso,
          tasaCompletitud
        },
        metadatos: {
          totalCeldas,
          celdasOcupadasPico: Math.round((ocupacionPico / 100) * totalCeldas),
          horasPico
        },
        // NUEVO: Datos de Comportamiento
        comportamiento: {
          patronesHora,
          zonas,
          frecuencia
        },
        // NUEVO: Datos Operacionales
        operacional: {
          distribucionHora,
          cancelaciones,
          tiempoPromedioReserva,
          duracionPromedio: tiempoPromedioReserva, // Alias
          celdasMasUsadas
        },
        calculadoEn: new Date(),
        version: 1
      };
      
      // ✅ Usar repository para guardar
      const resultado = await this.dailyStatsRepository.upsert(inicioDia, stats);
      
      logger.info(`✅ Estadísticas guardadas para ${inicioDia.toDateString()}`);
      logger.info(`📊 Estadísticas: ${reservas.length} reservas, ${ocupacionPromedio}% ocupación promedio`);
      
      return resultado;
      
    } catch (error) {
      logger.error(`❌ Error calculando estadísticas diarias para ${fecha}:`, error);
      throw error;
    }
  }
  
  /**
   * Calcula estadísticas para un rango de fechas
   * @param {Date} fechaInicio 
   * @param {Date} fechaFin 
   * @returns {Promise<Array>}
   */
  async calculateStatsForRange(fechaInicio, fechaFin) {
    const results = [];
    const fechaActual = new Date(fechaInicio);
    
    while (fechaActual <= fechaFin) {
      try {
        const stats = await this.calculateDailyStats(fechaActual);
        results.push(stats);
      } catch (error) {
        logger.error(`Error calculando estadísticas para ${fechaActual.toDateString()}:`, error);
      }
      
      fechaActual.setDate(fechaActual.getDate() + 1);
    }
    
    logger.info(`✅ Calculadas estadísticas para ${results.length} días`);
    return results;
  }
  
  /**
   * Calcula estadísticas para ayer (para el job diario)
   * @returns {Promise<Object>}
   */
  async calculateYesterdayStats() {
    const ayer = new Date();
    ayer.setDate(ayer.getDate() - 1);
    ayer.setHours(0, 0, 0, 0);
    
    return this.calculateDailyStats(ayer);
  }
}

// Exportar instancia singleton
const dailyStatsService = new DailyStatsService();

module.exports = dailyStatsService;
