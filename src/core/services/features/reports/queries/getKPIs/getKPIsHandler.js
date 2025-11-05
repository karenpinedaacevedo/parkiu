const logger = require('../../../../../utils/logger');

/**
 * Handler para obtener KPIs del sistema
 * Este es el handler más complejo, con lógica híbrida (histórico + tiempo real)
 */
class GetKPIsHandler {
  constructor(
    dailyStatsRepository,
    parkingCellRepository,
    reservationRepository,
    userRepository
  ) {
    this.dailyStatsRepository = dailyStatsRepository;
    this.parkingCellRepository = parkingCellRepository;
    this.reservationRepository = reservationRepository;
    this.userRepository = userRepository;
  }

  /**
   * Ejecutar query
   * @param {GetKPIsQuery} query
   * @returns {Promise<Object>}
   */
  async handle(query = {}) {
    try {
      logger.info('Obteniendo KPIs del sistema');
      
      // ============ LÓGICA DE COMPARACIÓN INTELIGENTE ============
      const { fechaInicio, fechaFin, fechaInicioComparacion, fechaFinComparacion, compararConPeriodoAnterior } = 
        this._calcularFechasYComparacion(query);
      
      // Calcular si es un solo día o un rango
      const diasRango = Math.ceil((fechaFin - fechaInicio) / (1000 * 60 * 60 * 24));
      const esUnSoloDia = diasRango <= 1;
      
      // Verificar si incluye hoy
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      const incluyeHoy = fechaFin >= hoy;
      
      // ===== ESTRATEGIA HÍBRIDA: Histórico + Tiempo Real =====
      let usandoHistorico = false;
      let kpisOcupacion, kpisUsuarios, kpisReservas;
      
      // CASO 1: Todo el rango es histórico (no incluye hoy)
      if (!incluyeHoy) {
        const resultado = await this._calcularKPIsHistorico(
          fechaInicio, fechaFin, fechaInicioComparacion, fechaFinComparacion,
          compararConPeriodoAnterior, esUnSoloDia, diasRango
        );
        
        if (resultado.success) {
          ({ kpisOcupacion, kpisUsuarios, kpisReservas } = resultado);
          usandoHistorico = true;
        }
      }
      
      // CASO 2: El rango incluye hoy (híbrido: histórico + tiempo real)
      if (!usandoHistorico && incluyeHoy && fechaInicio < hoy) {
        const resultado = await this._calcularKPIsHibrido(
          fechaInicio, fechaFin, fechaInicioComparacion, fechaFinComparacion,
          compararConPeriodoAnterior, hoy, diasRango
        );
        
        if (resultado.success) {
          ({ kpisOcupacion, kpisUsuarios, kpisReservas } = resultado);
          usandoHistorico = true;
        }
      }
      
      // CASO 3: Calcular en tiempo real (fallback o HOY)
      if (!usandoHistorico) {
        ({ kpisOcupacion, kpisUsuarios, kpisReservas } = await this._calcularKPIsTiempoReal(
          fechaInicio, fechaFin, fechaInicioComparacion, fechaFinComparacion,
          compararConPeriodoAnterior, esUnSoloDia, diasRango, hoy, incluyeHoy
        ));
      }
      
      logger.info('KPIs calculados:', {
        esUnSoloDia,
        diasRango,
        usandoHistorico,
        ocupacion: kpisOcupacion.actual,
        reservas: kpisReservas.totales
      });
      
      return {
        kpis: {
          ocupacion: kpisOcupacion,
          usuarios: kpisUsuarios,
          reservas: kpisReservas
        },
        meta: {
          esUnSoloDia,
          diasRango,
          usandoHistorico,
          compararConPeriodoAnterior,
          fechaInicio: fechaInicio.toISOString(),
          fechaFin: fechaFin.toISOString()
        }
      };
    } catch (error) {
      logger.error('Error obteniendo KPIs:', error);
      throw new Error(`Error obteniendo KPIs: ${error.message}`);
    }
  }

  /**
   * Calcular fechas y determinar si se debe comparar con período anterior
   * @private
   */
  _calcularFechasYComparacion(query = {}) {
    let fechaInicio, fechaFin, fechaInicioComparacion, fechaFinComparacion;
    let compararConPeriodoAnterior = true;
    
    if (query.fechaInicio && query.fechaFin) {
      // Usar fechas personalizadas
      fechaInicio = new Date(query.fechaInicio);
      fechaFin = new Date(query.fechaFin);
      
      fechaInicio.setHours(0, 0, 0, 0);
      fechaFin.setHours(23, 59, 59, 999);
      
      const diasRango = Math.ceil((fechaFin - fechaInicio) / (1000 * 60 * 60 * 24));
      const esUnSoloDia = diasRango <= 1;
      
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      const esHoy = fechaInicio.getTime() === hoy.getTime() && esUnSoloDia;
      
      if (esHoy) {
        // CASO 1: Si es HOY → comparar con AYER
        logger.info('📅 Detectado: HOY → Comparando con AYER');
        fechaInicioComparacion = new Date(hoy);
        fechaInicioComparacion.setDate(fechaInicioComparacion.getDate() - 1);
        fechaInicioComparacion.setHours(0, 0, 0, 0);
        
        fechaFinComparacion = new Date(fechaInicioComparacion);
        fechaFinComparacion.setHours(23, 59, 59, 999);
        
        compararConPeriodoAnterior = true;
      } else if (esUnSoloDia && fechaInicio < hoy) {
        // CASO 2: Si es un DÍA ESPECÍFICO en el pasado → comparar con HOY
        logger.info('📅 Detectado: DÍA ESPECÍFICO → Comparando con HOY');
        fechaInicioComparacion = new Date(hoy);
        fechaInicioComparacion.setHours(0, 0, 0, 0);
        
        fechaFinComparacion = new Date(hoy);
        fechaFinComparacion.setHours(23, 59, 59, 999);
        
        compararConPeriodoAnterior = true;
      } else if (diasRango > 1) {
        // CASO 3: Si es un RANGO DE FECHAS → NO comparar
        logger.info('📅 Detectado: RANGO DE FECHAS → Sin comparación');
        compararConPeriodoAnterior = false;
        fechaInicioComparacion = null;
        fechaFinComparacion = null;
      } else {
        // Fallback
        fechaInicioComparacion = new Date(fechaInicio);
        fechaInicioComparacion.setDate(fechaInicioComparacion.getDate() - diasRango);
        fechaFinComparacion = new Date(fechaInicio);
        fechaFinComparacion.setMilliseconds(-1);
        compararConPeriodoAnterior = true;
      }
    } else {
      // Sin parámetros → Usar HOY y comparar con AYER
      logger.info('📅 Sin parámetros → Usando HOY y comparando con AYER');
      fechaInicio = new Date();
      fechaInicio.setHours(0, 0, 0, 0);
      
      fechaFin = new Date(fechaInicio);
      fechaFin.setHours(23, 59, 59, 999);
      
      fechaInicioComparacion = new Date(fechaInicio);
      fechaInicioComparacion.setDate(fechaInicioComparacion.getDate() - 1);
      fechaInicioComparacion.setHours(0, 0, 0, 0);
      
      fechaFinComparacion = new Date(fechaInicioComparacion);
      fechaFinComparacion.setHours(23, 59, 59, 999);
      
      compararConPeriodoAnterior = true;
    }
    
    return {
      fechaInicio,
      fechaFin,
      fechaInicioComparacion,
      fechaFinComparacion,
      compararConPeriodoAnterior
    };
  }

  /**
   * Calcular KPIs usando solo datos históricos
   * @private
   */
  async _calcularKPIsHistorico(
    fechaInicio, fechaFin, fechaInicioComparacion, fechaFinComparacion,
    compararConPeriodoAnterior, esUnSoloDia, diasRango
  ) {
    logger.info('📚 Intentando usar tabla de histórico');
    
    try {
      // Obtener estadísticas del período seleccionado
      const statsPeriodo = await this.dailyStatsRepository.calculateAverages(fechaInicio, fechaFin);
      
      // Obtener estadísticas de comparación solo si se debe comparar
      const statsPeriodoAnterior = compararConPeriodoAnterior 
        ? await this.dailyStatsRepository.calculateAverages(fechaInicioComparacion, fechaFinComparacion)
        : null;
      
      if (!statsPeriodo) {
        logger.warn('⚠️ No hay datos históricos');
        return { success: false };
      }
      
      // Determinar texto de comparación
      const comparacionTexto = (compararConPeriodoAnterior && statsPeriodoAnterior && esUnSoloDia) ? 'vs hoy' : null;
      
      // Calcular cambios solo si hay comparación
      let cambioOcupacion = 0, cambioReservas = 0;
      if (compararConPeriodoAnterior && statsPeriodoAnterior) {
        cambioOcupacion = statsPeriodo.ocupacion.promedio - statsPeriodoAnterior.ocupacion.promedio;
        cambioReservas = statsPeriodo.reservas.totales - statsPeriodoAnterior.reservas.totales;
      }
      
      const kpisOcupacion = {
        actual: statsPeriodo.ocupacion.promedio,
        promedio: statsPeriodo.ocupacion.promedio,
        pico: statsPeriodo.ocupacion.pico,
        valle: statsPeriodo.ocupacion.valle,
        tendencia: compararConPeriodoAnterior ? (cambioOcupacion > 0 ? 'up' : cambioOcupacion < 0 ? 'down' : 'stable') : null,
        cambio: compararConPeriodoAnterior ? {
          valor: cambioOcupacion,
          porcentaje: statsPeriodoAnterior?.ocupacion.promedio > 0 
            ? Math.round((cambioOcupacion / statsPeriodoAnterior.ocupacion.promedio) * 100) 
            : 0,
          comparacion: comparacionTexto
        } : null,
        label: esUnSoloDia ? 'Ocupación Promedio del Día' : `Ocupación Promedio (${diasRango} días)`
      };
      
      const kpisUsuarios = {
        activos: statsPeriodo.usuarios.activos,
        nuevos: statsPeriodo.usuarios.nuevos,
        recurrentes: Math.max(0, statsPeriodo.usuarios.activos - statsPeriodo.usuarios.nuevos),
        tendencia: compararConPeriodoAnterior ? 'stable' : null,
        cambio: compararConPeriodoAnterior ? { valor: 0, porcentaje: 0, comparacion: comparacionTexto } : null,
        label: esUnSoloDia ? 'Usuarios del Día' : `Usuarios (${diasRango} días)`
      };
      
      const kpisReservas = {
        totales: statsPeriodo.reservas.totales,
        completadas: statsPeriodo.reservas.completadas,
        canceladas: statsPeriodo.reservas.canceladas,
        tendencia: compararConPeriodoAnterior ? (cambioReservas > 0 ? 'up' : cambioReservas < 0 ? 'down' : 'stable') : null,
        cambio: compararConPeriodoAnterior ? {
          valor: cambioReservas,
          porcentaje: statsPeriodoAnterior?.reservas.totales > 0 
            ? Math.round((cambioReservas / statsPeriodoAnterior.reservas.totales) * 100) 
            : 0,
          comparacion: comparacionTexto
        } : null,
        label: esUnSoloDia ? 'Reservas del Día' : `Total de Reservas (${diasRango} días)`
      };
      
      logger.info('✅ KPIs obtenidos desde histórico');
      return { success: true, kpisOcupacion, kpisUsuarios, kpisReservas };
    } catch (error) {
      logger.error('❌ Error leyendo histórico:', error);
      return { success: false };
    }
  }

  /**
   * Calcular KPIs en modo híbrido (histórico + tiempo real para hoy)
   * @private
   */
  async _calcularKPIsHibrido(
    fechaInicio, fechaFin, fechaInicioComparacion, fechaFinComparacion,
    compararConPeriodoAnterior, hoy, diasRango
  ) {
    logger.info('🔀 Intentando modo HÍBRIDO (histórico + tiempo real)');
    
    try {
      // Calcular fecha de ayer
      const ayer = new Date(hoy);
      ayer.setDate(ayer.getDate() - 1);
      ayer.setHours(0, 0, 0, 0);
      const finAyer = new Date(ayer);
      finAyer.setHours(23, 59, 59, 999);
      
      // Obtener histórico (desde fechaInicio hasta ayer)
      const statsHistorico = fechaInicio < hoy 
        ? await this.dailyStatsRepository.calculateAverages(fechaInicio, finAyer)
        : null;
      
      // Obtener datos de HOY en tiempo real
      const ahora = new Date();
      const [celdas, reservasHoy, usuarios] = await Promise.all([
        this.parkingCellRepository.getAll(),
        this.reservationRepository.getByDateRange(hoy, ahora),
        this.userRepository.getAll()
      ]);
      
      const totalCeldas = celdas.length;
      const ocupacionPromedioHoy = totalCeldas > 0 
        ? Math.round((reservasHoy.length / totalCeldas) * 100) 
        : 0;
      
      // Combinar histórico + hoy
      const diasHistorico = statsHistorico ? statsHistorico.diasCalculados : 0;
      const diasTotal = diasHistorico + 1;
      
      const ocupacionCombinada = statsHistorico
        ? Math.round(((statsHistorico.ocupacion.promedio * diasHistorico) + ocupacionPromedioHoy) / diasTotal)
        : ocupacionPromedioHoy;
      
      const reservasCombinadas = (statsHistorico?.reservas.totales || 0) + reservasHoy.length;
      const reservasCompletadasCombinadas = (statsHistorico?.reservas.completadas || 0) + 
        reservasHoy.filter(r => r.status === 'completada').length;
      const reservasCanceladasCombinadas = (statsHistorico?.reservas.canceladas || 0) + 
        reservasHoy.filter(r => r.status === 'cancelada').length;
      
      // Comparación
      const statsPeriodoAnterior = compararConPeriodoAnterior 
        ? await this.dailyStatsRepository.calculateAverages(fechaInicioComparacion, fechaFinComparacion)
        : null;
      
      let cambioOcupacion = 0, cambioReservas = 0;
      if (compararConPeriodoAnterior && statsPeriodoAnterior) {
        cambioOcupacion = ocupacionCombinada - statsPeriodoAnterior.ocupacion.promedio;
        cambioReservas = reservasCombinadas - statsPeriodoAnterior.reservas.totales;
      }
      
      const kpisOcupacion = {
        actual: ocupacionCombinada,
        promedio: ocupacionCombinada,
        pico: Math.max(statsHistorico?.ocupacion.pico || 0, ocupacionPromedioHoy),
        valle: Math.min(statsHistorico?.ocupacion.valle || 100, ocupacionPromedioHoy),
        tendencia: compararConPeriodoAnterior ? (cambioOcupacion > 0 ? 'up' : cambioOcupacion < 0 ? 'down' : 'stable') : null,
        cambio: compararConPeriodoAnterior ? {
          valor: cambioOcupacion,
          porcentaje: statsPeriodoAnterior?.ocupacion.promedio > 0 
            ? Math.round((cambioOcupacion / statsPeriodoAnterior.ocupacion.promedio) * 100) 
            : 0,
          comparacion: null
        } : null,
        label: `Ocupación Promedio (${diasRango} días)`
      };
      
      const kpisUsuarios = {
        activos: usuarios.length,
        nuevos: usuarios.filter(u => new Date(u.createdAt) >= fechaInicio && new Date(u.createdAt) <= ahora).length,
        recurrentes: Math.max(0, usuarios.length - usuarios.filter(u => new Date(u.createdAt) >= fechaInicio).length),
        tendencia: compararConPeriodoAnterior ? 'stable' : null,
        cambio: compararConPeriodoAnterior ? { valor: 0, porcentaje: 0, comparacion: null } : null,
        label: `Usuarios (${diasRango} días)`
      };
      
      const kpisReservas = {
        totales: reservasCombinadas,
        completadas: reservasCompletadasCombinadas,
        canceladas: reservasCanceladasCombinadas,
        tendencia: compararConPeriodoAnterior ? (cambioReservas > 0 ? 'up' : cambioReservas < 0 ? 'down' : 'stable') : null,
        cambio: compararConPeriodoAnterior ? {
          valor: cambioReservas,
          porcentaje: statsPeriodoAnterior?.reservas.totales > 0 
            ? Math.round((cambioReservas / statsPeriodoAnterior.reservas.totales) * 100) 
            : 0,
          comparacion: null
        } : null,
        label: `Total de Reservas (${diasRango} días)`
      };
      
      logger.info('✅ KPIs obtenidos en modo híbrido');
      return { success: true, kpisOcupacion, kpisUsuarios, kpisReservas };
    } catch (error) {
      logger.error('❌ Error en modo híbrido:', error);
      return { success: false };
    }
  }

  /**
   * Calcular KPIs en tiempo real (fallback o HOY)
   * @private
   */
  async _calcularKPIsTiempoReal(
    fechaInicio, fechaFin, fechaInicioComparacion, fechaFinComparacion,
    compararConPeriodoAnterior, esUnSoloDia, diasRango, hoy, incluyeHoy
  ) {
    logger.info('⚡ Calculando KPIs en tiempo real');
    
    // Obtener datos
    const celdas = await this.parkingCellRepository.getAll();
    const usuarios = await this.userRepository.getActiveUsers();
    const reservasPeriodo = await this.reservationRepository.getByDateRange(fechaInicio, fechaFin);
    
    const reservasPeriodoAnterior = compararConPeriodoAnterior 
      ? await this.reservationRepository.getByDateRange(fechaInicioComparacion, fechaFinComparacion)
      : [];
    
    const totalCeldas = celdas.length;
    
    // Determinar texto de comparación
    const esHoyActual = fechaInicio.getTime() === hoy.getTime() && esUnSoloDia;
    const comparacionTexto = compararConPeriodoAnterior 
      ? (esHoyActual ? 'vs ayer' : (esUnSoloDia ? 'vs hoy' : null))
      : null;
    
    // Calcular ocupación
    const ocupacionPromedioDia = totalCeldas > 0 
      ? Math.round((reservasPeriodo.length / totalCeldas) * 100) 
      : 0;
    
    const ocupacionPico = Math.min(100, Math.round(ocupacionPromedioDia * 1.3));
    const ocupacionValle = Math.max(0, Math.round(ocupacionPromedioDia * 0.7));
    
    // Comparar con período anterior
    let cambioOcupacion = 0, porcentajeCambioOcupacion = 0;
    if (compararConPeriodoAnterior && reservasPeriodoAnterior.length > 0) {
      const ocupacionPeriodoAnterior = totalCeldas > 0 
        ? Math.round((reservasPeriodoAnterior.length / totalCeldas) * 100) 
        : 0;
      cambioOcupacion = ocupacionPromedioDia - ocupacionPeriodoAnterior;
      porcentajeCambioOcupacion = ocupacionPeriodoAnterior > 0 
        ? Math.round((cambioOcupacion / ocupacionPeriodoAnterior) * 100) 
        : 0;
    }
    
    const kpisOcupacion = {
      actual: ocupacionPromedioDia,
      promedio: ocupacionPromedioDia,
      pico: ocupacionPico,
      valle: ocupacionValle,
      tendencia: compararConPeriodoAnterior ? (cambioOcupacion > 0 ? 'up' : cambioOcupacion < 0 ? 'down' : 'stable') : null,
      cambio: compararConPeriodoAnterior ? {
        valor: cambioOcupacion,
        porcentaje: porcentajeCambioOcupacion,
        comparacion: comparacionTexto
      } : null,
      label: esUnSoloDia ? (incluyeHoy ? 'Ocupación de Hoy' : 'Ocupación Promedio del Día') : `Ocupación Promedio (${diasRango} días)`
    };
    
    // Usuarios
    const usuariosNuevosDelDia = usuarios.filter(user => {
      const userDate = new Date(user.createdAt);
      return userDate >= fechaInicio && userDate <= fechaFin;
    }).length;
    
    const kpisUsuarios = {
      activos: usuarios.length,
      nuevos: usuariosNuevosDelDia,
      recurrentes: Math.max(0, usuarios.length - usuariosNuevosDelDia),
      tendencia: 'stable',
      cambio: {
        valor: 0,
        porcentaje: 0,
        comparacion: comparacionTexto
      },
      label: 'Usuarios del Día'
    };
    
    // Reservas
    const reservasCompletadas = reservasPeriodo.filter(res => res.status === 'completada').length;
    const reservasCanceladas = reservasPeriodo.filter(res => res.status === 'cancelada').length;
    const cambioReservas = reservasPeriodo.length - reservasPeriodoAnterior.length;
    const porcentajeCambioReservas = reservasPeriodoAnterior.length > 0 
      ? Math.round((cambioReservas / reservasPeriodoAnterior.length) * 100) 
      : 0;
    
    const kpisReservas = {
      totales: reservasPeriodo.length,
      completadas: reservasCompletadas,
      canceladas: reservasCanceladas,
      tendencia: cambioReservas > 0 ? 'up' : cambioReservas < 0 ? 'down' : 'stable',
      cambio: {
        valor: cambioReservas,
        porcentaje: porcentajeCambioReservas,
        comparacion: comparacionTexto
      },
      label: 'Reservas de Hoy'
    };
    
    return { kpisOcupacion, kpisUsuarios, kpisReservas };
  }
}

module.exports = GetKPIsHandler;

