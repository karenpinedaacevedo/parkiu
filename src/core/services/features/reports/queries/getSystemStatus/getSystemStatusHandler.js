const logger = require('../../../../../utils/logger');
const os = require('os');
const process = require('process');
const mongoose = require('mongoose');

/**
 * Handler para obtener estado del sistema
 */
class GetSystemStatusHandler {
  constructor(parkingCellRepository) {
    this.parkingCellRepository = parkingCellRepository;
  }

  /**
   * Ejecutar query
   * @param {GetSystemStatusQuery} query
   * @returns {Promise<Object>}
   */
  async handle(query) {
    try {
      logger.info('Obteniendo estado del sistema');
      
      // Calcular uso de CPU
      const cpuUsage = process.cpuUsage();
      const cpuPercent = Math.round((cpuUsage.user + cpuUsage.system) / 1000000);
      
      // Calcular uso de memoria
      const totalMem = os.totalmem();
      const freeMem = os.freemem();
      const usedMem = totalMem - freeMem;
      const memPercent = Math.round((usedMem / totalMem) * 100);
      
      // Uptime
      const uptime = Math.round(os.uptime());
      const uptimeHours = Math.floor(uptime / 3600);
      const uptimeMinutes = Math.floor((uptime % 3600) / 60);
      
      // Estado de la base de datos
      const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
      
      // Medir latencia de la BD con query simple
      const dbStartTime = Date.now();
      await this.parkingCellRepository.getAll();
      const dbLatency = Date.now() - dbStartTime;
      
      const dbConnections = mongoose.connection.readyState === 1 ? 1 : 0;
      
      // Datos reales de celdas
      const celdas = await this.parkingCellRepository.getAll();
      const totalCells = celdas.length;
      const availableCells = celdas.filter(celda => celda.state === 'disponible').length;
      const occupiedCells = celdas.filter(celda => celda.state === 'ocupado').length;
      const disabledCells = celdas.filter(celda => celda.state === 'inhabilitado').length;
      
      logger.info('Datos reales de celdas obtenidos:', {
        total: totalCells,
        disponibles: availableCells,
        ocupadas: occupiedCells,
        inhabilitadas: disabledCells
      });
      
      const systemStatus = {
        sistema: {
          estado: 'operativo',
          uptime: `${uptimeHours}h ${uptimeMinutes}m`,
          version: process.version,
          plataforma: os.platform()
        },
        recursos: {
          cpu: {
            uso: Math.min(cpuPercent, 100),
            estado: cpuPercent < 80 ? 'normal' : cpuPercent < 95 ? 'alto' : 'critico'
          },
          memoria: {
            uso: memPercent,
            total: Math.round(totalMem / 1024 / 1024 / 1024),
            disponible: Math.round(freeMem / 1024 / 1024 / 1024),
            estado: memPercent < 80 ? 'normal' : memPercent < 95 ? 'alto' : 'critico'
          }
        },
        servicios: {
          baseDatos: {
            estado: dbStatus,
            latencia: dbLatency,
            conexiones: dbConnections
          },
          cache: {
            estado: 'no-implementado',
            uso: 0,
            nota: 'Sistema de caché no implementado aún'
          }
        },
        infraestructura: {
          celdas: {
            total: totalCells,
            disponibles: availableCells,
            ocupadas: occupiedCells,
            inhabilitadas: disabledCells,
            estado: disabledCells === 0 ? 'normal' : disabledCells < 3 ? 'advertencia' : 'critico'
          }
        },
        ultimaActualizacion: new Date().toISOString()
      };
      
      return systemStatus;
    } catch (error) {
      logger.error('Error obteniendo estado del sistema:', error);
      throw new Error(`Error obteniendo estado del sistema: ${error.message}`);
    }
  }
}

module.exports = GetSystemStatusHandler;

