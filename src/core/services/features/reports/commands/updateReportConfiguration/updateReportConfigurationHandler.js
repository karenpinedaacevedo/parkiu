const logger = require('../../../../../utils/logger');

/**
 * Handler para actualizar la configuración de reportes
 */
class UpdateReportConfigurationHandler {
  constructor(reportConfigurationRepository) {
    this.reportConfigurationRepository = reportConfigurationRepository;
  }

  /**
   * Ejecutar comando para actualizar la configuración
   */
  async execute(configData, userId) {
    try {
      logger.info('Actualizando configuración de reportes');
      
      // Validar datos
      this.validateConfigData(configData);
      
      // Actualizar o crear configuración activa
      const config = await this.reportConfigurationRepository.updateOrCreateActive(
        configData,
        userId
      );
      
      logger.info(`Configuración de reportes actualizada exitosamente por usuario ${userId}`);
      
      return config;
    } catch (error) {
      logger.error('Error en UpdateReportConfigurationHandler:', error);
      throw error;
    }
  }

  /**
   * Validar datos de configuración
   */
  validateConfigData(configData) {
    const {
      reportesAutomaticos,
      frecuenciaReportes,
      destinatarios,
      tiposReporte,
      alertas,
      umbrales
    } = configData;

    // Validar reportesAutomaticos
    if (reportesAutomaticos !== undefined && typeof reportesAutomaticos !== 'boolean') {
      throw new Error('El campo reportesAutomaticos debe ser booleano');
    }

    // Validar frecuenciaReportes
    if (frecuenciaReportes && !['daily', 'weekly', 'monthly'].includes(frecuenciaReportes)) {
      throw new Error('Frecuencia de reportes inválida. Debe ser: daily, weekly o monthly');
    }

    // Validar destinatarios
    if (destinatarios) {
      if (!Array.isArray(destinatarios)) {
        throw new Error('Los destinatarios deben ser un array');
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const emailsInvalidos = destinatarios.filter(email => !emailRegex.test(email));
      
      if (emailsInvalidos.length > 0) {
        throw new Error(`Emails inválidos: ${emailsInvalidos.join(', ')}`);
      }
    }

    // Validar tiposReporte
    if (tiposReporte) {
      if (!Array.isArray(tiposReporte)) {
        throw new Error('Los tipos de reporte deben ser un array');
      }

      const tiposValidos = ['ocupacion', 'usuarios', 'reservas', 'ingresos', 'mantenimiento'];
      const tiposInvalidos = tiposReporte.filter(tipo => !tiposValidos.includes(tipo));
      
      if (tiposInvalidos.length > 0) {
        throw new Error(`Tipos de reporte inválidos: ${tiposInvalidos.join(', ')}`);
      }
    }

    // Validar alertas
    if (alertas) {
      if (typeof alertas !== 'object') {
        throw new Error('Las alertas deben ser un objeto');
      }

      const alertasValidas = ['ocupacionCritica', 'mantenimiento', 'errores', 'nuevosUsuarios'];
      
      Object.keys(alertas).forEach(key => {
        if (!alertasValidas.includes(key)) {
          throw new Error(`Tipo de alerta inválido: ${key}`);
        }
        if (typeof alertas[key] !== 'boolean') {
          throw new Error(`El valor de la alerta ${key} debe ser booleano`);
        }
      });
    }

    // Validar umbrales
    if (umbrales) {
      if (typeof umbrales !== 'object') {
        throw new Error('Los umbrales deben ser un objeto');
      }

      // Validar ocupacionCritica
      if (umbrales.ocupacionCritica !== undefined) {
        if (typeof umbrales.ocupacionCritica !== 'number') {
          throw new Error('El umbral de ocupación crítica debe ser un número');
        }
        if (umbrales.ocupacionCritica < 0 || umbrales.ocupacionCritica > 100) {
          throw new Error('El umbral de ocupación crítica debe estar entre 0 y 100');
        }
      }

      // Validar tiempoRespuesta
      if (umbrales.tiempoRespuesta !== undefined) {
        if (typeof umbrales.tiempoRespuesta !== 'number') {
          throw new Error('El tiempo de respuesta debe ser un número');
        }
        if (umbrales.tiempoRespuesta < 0) {
          throw new Error('El tiempo de respuesta debe ser mayor a 0');
        }
      }

      // Validar erroresPorHora
      if (umbrales.erroresPorHora !== undefined) {
        if (typeof umbrales.erroresPorHora !== 'number') {
          throw new Error('Los errores por hora deben ser un número');
        }
        if (umbrales.erroresPorHora < 0) {
          throw new Error('Los errores por hora deben ser mayor a 0');
        }
      }
    }

    return true;
  }
}

module.exports = UpdateReportConfigurationHandler;

