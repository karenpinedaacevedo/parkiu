const ARIMA = require('arima');
const logger = require('../utils/logger');

class PredictionService {
  constructor(
    dailyStatsRepository = null,
    parkingCellRepository = null,
    userRepository = null
  ) {
    this.dailyStatsRepository = dailyStatsRepository;
    this.parkingCellRepository = parkingCellRepository;
    this.userRepository = userRepository;
  }

  /**
   * Inyectar repositories (para lazy initialization)
   */
  setRepositories(dailyStatsRepository, parkingCellRepository, userRepository) {
    this.dailyStatsRepository = dailyStatsRepository;
    this.parkingCellRepository = parkingCellRepository;
    this.userRepository = userRepository;
  }

  /**
   * Obtiene predicciones usando modelo ARIMA basado en datos históricos
   * @param {number} dias - Número de días a predecir (1-30)
   * @returns {Promise<{ocupacion: number[], usuarios: number[], reservas: number[]}>}
   */
  async getPredictions(dias = 7) {
    try {
      if (!this.dailyStatsRepository) {
        throw new Error('PredictionService: repositories no configurados');
      }

      logger.info(`Generando predicciones ARIMA para ${dias} días`);
      
      // 1. ✅ Usar repository en lugar de modelo directo
      const treintaDiasAtras = new Date();
      treintaDiasAtras.setDate(treintaDiasAtras.getDate() - 30);
      treintaDiasAtras.setHours(0, 0, 0, 0);
      
      const historicos = await this.dailyStatsRepository.getByDateRange(
        treintaDiasAtras,
        new Date()
      );
      
      // 2. Verificar si hay suficientes datos
      if (historicos.length < 7) {
        logger.warn(`Solo hay ${historicos.length} registros históricos. Se requieren al menos 7. Usando fallback.`);
        return await this.getFallbackPredictions(dias);
      }
      
      logger.info(`Usando ${historicos.length} registros históricos para entrenar modelo`);
      
      // 3. Extraer serie temporal de ocupación (promedio diario)
      const ocupacionHistorica = historicos.map(h => {
        const ocupacion = h.ocupacion?.promedio || 0;
        return Math.max(0, Math.min(100, ocupacion)); // Limitar 0-100%
      });
      
      // 4. Verificar que no todos sean ceros (datos inválidos para ARIMA)
      const sumaOcupaciones = ocupacionHistorica.reduce((a, b) => a + b, 0);
      const ocupacionMaxima = Math.max(...ocupacionHistorica);
      
      if (sumaOcupaciones === 0 || ocupacionMaxima === 0) {
        logger.warn('Todos los valores históricos son 0 - No hay variación para entrenar ARIMA. Usando fallback.');
        return await this.getFallbackPredictions(dias);
      }
      
      // 5. Verificar que haya variación mínima (no todos valores iguales)
      const valorUnico = ocupacionHistorica.every(v => v === ocupacionHistorica[0]);
      if (valorUnico) {
        logger.warn('Todos los valores históricos son idénticos - No hay variación para entrenar ARIMA. Usando fallback.');
        return await this.getFallbackPredictions(dias);
      }
      
      // 6. Entrenar modelo ARIMA
      const arima = new ARIMA({
        p: 2,  // Orden autoregresivo
        d: 1,  // Orden de diferenciación
        q: 2,  // Orden de media móvil
        verbose: false
      });
      
      arima.train(ocupacionHistorica);
      logger.info('Modelo ARIMA entrenado exitosamente');
      
      // 7. Predecir
      const prediccionesOcupacion = arima.predict(dias);
      
      // 8. Ajustar valores (0-100%) y limpiar
      const ocupacionLimpia = prediccionesOcupacion.map(v => {
        // Si el valor es NaN, usar el promedio histórico
        if (isNaN(v) || v === null || v === undefined) {
          const promedioHistorico = Math.round(sumaOcupaciones / ocupacionHistorica.length);
          return promedioHistorico;
        }
        const valor = Math.round(v);
        return Math.max(0, Math.min(100, valor)); // Limitar rango
      });
      
      // 9. Verificar que las predicciones sean válidas
      const tieneNaN = ocupacionLimpia.some(v => isNaN(v));
      if (tieneNaN) {
        logger.warn('Predicciones ARIMA contienen NaN - Usando fallback.');
        return await this.getFallbackPredictions(dias);
      }
      
      // 10. Calcular métricas para usuarios y reservas
      const ultimoRegistro = historicos[historicos.length - 1];
      const avgOcupacionActual = ocupacionHistorica[ocupacionHistorica.length - 1] || 30;
      const avgUsuarios = ultimoRegistro?.usuarios?.activos || 5;
      const totalCeldas = ultimoRegistro?.metadatos?.totalCeldas || 20;
      
      // 11. Generar predicciones de usuarios y reservas basadas en ocupación
      const usuarios = ocupacionLimpia.map(ocupacion => {
        // Relación proporcional: más ocupación = más usuarios activos
        const ratio = avgOcupacionActual > 0 ? ocupacion / avgOcupacionActual : 1;
        return Math.max(1, Math.round(avgUsuarios * ratio));
      });
      
      const reservas = ocupacionLimpia.map(ocupacion => {
        // Reservas = % ocupación * total de celdas
        return Math.round((ocupacion / 100) * totalCeldas);
      });
      
      logger.info('Predicciones ARIMA generadas:', {
        dias,
        ocupacionPromedio: Math.round(ocupacionLimpia.reduce((a,b) => a+b, 0) / dias),
        ocupacionMax: Math.max(...ocupacionLimpia),
        ocupacionMin: Math.min(...ocupacionLimpia)
      });
      
      return {
        ocupacion: ocupacionLimpia,
        usuarios,
        reservas
      };
      
    } catch (error) {
      logger.error('Error en predicción ARIMA:', error);
      logger.info('Usando predicciones fallback');
      return await this.getFallbackPredictions(dias);
    }
  }
  
  /**
   * Método fallback: predicción simple cuando ARIMA falla o no hay datos
   * Usa la lógica actual basada en tendencias y factores de día
   * @param {number} numDias - Número de días a predecir
   * @returns {Promise<{ocupacion: number[], usuarios: number[], reservas: number[]}>}
   */
  async getFallbackPredictions(numDias) {
    try {
      logger.info('Generando predicciones con método fallback (estadística simple)');
      
      // ✅ Usar repositories en lugar de modelos directos
      const [celdas, usuarios] = await Promise.all([
        this.parkingCellRepository.getAll(),
        this.userRepository.getActiveUsers()
      ]);
      
      const totalCeldas = celdas.length;
      const celdasOcupadas = celdas.filter(c => c.state === 'ocupado' || c.status === 'ocupado').length;
      const ocupacionActual = totalCeldas > 0 
        ? Math.round((celdasOcupadas / totalCeldas) * 100) 
        : 30; // Default 30%
      const usuariosActuales = usuarios.length || 5;
      
      const predicciones = {
        ocupacion: [],
        usuarios: [],
        reservas: []
      };
      
      // Factores de tendencia
      const tendenciaOcupacion = 1.02; // 2% crecimiento estimado
      const tendenciaUsuarios = 1.03; // 3% crecimiento estimado
      
      for (let i = 0; i < numDias; i++) {
        // Ocupación con variación semanal
        const diaFuturo = new Date();
        diaFuturo.setDate(diaFuturo.getDate() + i);
        const diaSemana = diaFuturo.getDay();
        
        let factorDia = 1.0;
        if (diaSemana === 0 || diaSemana === 6) {
          factorDia = 0.7; // Fin de semana (menos actividad)
        }
        
        const ocupacionPred = Math.min(100, Math.round(
          ocupacionActual * Math.pow(tendenciaOcupacion, i / 7) * factorDia + (Math.random() * 10 - 5)
        ));
        
        const usuariosPred = Math.round(
          usuariosActuales * Math.pow(tendenciaUsuarios, i / 7) + (Math.random() * 5 - 2.5)
        );
        
        const reservasPred = Math.round(ocupacionPred * totalCeldas / 100);
        
        predicciones.ocupacion.push(Math.max(0, ocupacionPred));
        predicciones.usuarios.push(Math.max(1, usuariosPred));
        predicciones.reservas.push(Math.max(0, reservasPred));
      }
      
      logger.info('Predicciones fallback generadas:', {
        dias: numDias,
        ocupacionPromedio: Math.round(predicciones.ocupacion.reduce((a,b) => a+b, 0) / numDias)
      });
      
      return predicciones;
      
    } catch (error) {
      logger.error('Error en predicciones fallback:', error);
      
      // Último recurso: predicciones muy básicas
      return {
        ocupacion: Array(numDias).fill(30),
        usuarios: Array(numDias).fill(5),
        reservas: Array(numDias).fill(6)
      };
    }
  }
}

// Exportar instancia singleton
const predictionService = new PredictionService();

module.exports = predictionService;
