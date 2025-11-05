const ReportConfiguration = require('../../core/domain/models/ReportConfiguration');
const logger = require('../../core/utils/logger');

/**
 * Repositorio para la configuración de reportes
 */
class ReportConfigurationRepository {
  /**
   * Obtener la configuración activa
   */
  async getActiveConfiguration() {
    try {
      // Obtener configuración sin populate para evitar errores si el modelo User no está cargado
      const config = await ReportConfiguration.findOne({ isActive: true });
      
      return config;
    } catch (error) {
      logger.error('Error obteniendo configuración activa:', error);
      throw error;
    }
  }

  /**
   * Obtener configuración por ID
   */
  async getById(id) {
    try {
      return await ReportConfiguration.findById(id);
    } catch (error) {
      logger.error('Error obteniendo configuración por ID:', error);
      throw error;
    }
  }

  /**
   * Crear nueva configuración (y desactivar anteriores)
   */
  async create(configData, userId) {
    try {
      // Desactivar todas las configuraciones anteriores
      await ReportConfiguration.updateMany({}, { isActive: false });
      
      // Crear nueva configuración activa
      const config = new ReportConfiguration({
        ...configData,
        isActive: true,
        createdBy: userId,
        updatedBy: userId
      });
      
      await config.save();
      
      logger.info(`Configuración de reportes creada por usuario ${userId}`);
      return config;
    } catch (error) {
      logger.error('Error creando configuración:', error);
      throw error;
    }
  }

  /**
   * Actualizar configuración existente
   */
  async update(id, configData, userId) {
    try {
      const config = await ReportConfiguration.findById(id);
      
      if (!config) {
        throw new Error('Configuración no encontrada');
      }

      // Actualizar campos
      Object.keys(configData).forEach(key => {
        if (configData[key] !== undefined) {
          config[key] = configData[key];
        }
      });
      
      config.updatedBy = userId;
      
      await config.save();
      
      logger.info(`Configuración de reportes actualizada por usuario ${userId}`);
      return config;
    } catch (error) {
      logger.error('Error actualizando configuración:', error);
      throw error;
    }
  }

  /**
   * Actualizar o crear configuración activa (upsert simplificado)
   */
  async updateOrCreateActive(configData, userId) {
    try {
      const activeConfig = await this.getActiveConfiguration();
      
      if (activeConfig) {
        return await this.update(activeConfig._id, configData, userId);
      } else {
        return await this.create(configData, userId);
      }
    } catch (error) {
      logger.error('Error en updateOrCreateActive:', error);
      throw error;
    }
  }

  /**
   * Obtener todas las configuraciones (historial)
   */
  async getAll(options = {}) {
    try {
      const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = options;
      
      const query = ReportConfiguration.find()
        .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
        .skip((page - 1) * limit)
        .limit(limit);
      
      const [configurations, total] = await Promise.all([
        query.exec(),
        ReportConfiguration.countDocuments()
      ]);
      
      return {
        configurations,
        total,
        page,
        totalPages: Math.ceil(total / limit)
      };
    } catch (error) {
      logger.error('Error obteniendo todas las configuraciones:', error);
      throw error;
    }
  }

  /**
   * Verificar si existe una configuración
   */
  async exists() {
    try {
      const count = await ReportConfiguration.countDocuments();
      return count > 0;
    } catch (error) {
      logger.error('Error verificando existencia de configuración:', error);
      throw error;
    }
  }

  /**
   * Eliminar configuración por ID
   */
  async delete(id) {
    try {
      const config = await ReportConfiguration.findById(id);
      
      if (!config) {
        throw new Error('Configuración no encontrada');
      }

      // Si es la configuración activa, no permitir eliminar
      if (config.isActive) {
        throw new Error('No se puede eliminar la configuración activa');
      }

      await config.remove();
      
      logger.info(`Configuración de reportes eliminada: ${id}`);
      return true;
    } catch (error) {
      logger.error('Error eliminando configuración:', error);
      throw error;
    }
  }

  /**
   * Obtener configuración por defecto (para seed inicial)
   */
  getDefaultConfiguration() {
    return {
      reportesAutomaticos: true,
      frecuenciaReportes: 'weekly',
      destinatarios: ['admin@parkiu.com'],
      tiposReporte: ['ocupacion', 'usuarios', 'reservas'],
      alertas: {
        ocupacionCritica: true,
        mantenimiento: true,
        errores: true,
        nuevosUsuarios: false
      },
      umbrales: {
        ocupacionCritica: 90,
        tiempoRespuesta: 5,
        erroresPorHora: 10
      }
    };
  }

  /**
   * Crear configuración por defecto si no existe
   */
  async seedDefaultConfiguration() {
    try {
      const exists = await this.exists();
      
      if (!exists) {
        const defaultConfig = this.getDefaultConfiguration();
        const config = await this.create(defaultConfig, null);
        logger.info('Configuración de reportes por defecto creada');
        return config;
      }
      
      logger.info('Ya existe una configuración de reportes');
      return null;
    } catch (error) {
      logger.error('Error creando configuración por defecto:', error);
      throw error;
    }
  }
}

module.exports = ReportConfigurationRepository;

