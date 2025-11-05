const HourSuggestion = require('../database/models/HourSuggestion');
const logger = require('../../core/utils/logger');

/**
 * Hour Suggestion Repository
 * Maneja operaciones CRUD para sugerencias de horarios
 */
class HourSuggestionRepository {
  /**
   * Obtener todas las sugerencias
   */
  async getAll() {
    try {
      return await HourSuggestion.find().sort({ dayOfWeek: 1, priority: -1 });
    } catch (error) {
      logger.error('Error obteniendo todas las sugerencias:', error);
      throw error;
    }
  }

  /**
   * Obtener sugerencias activas
   */
  async getActive() {
    try {
      return await HourSuggestion.findActive();
    } catch (error) {
      logger.error('Error obteniendo sugerencias activas:', error);
      throw error;
    }
  }

  /**
   * Obtener sugerencias del día actual
   */
  async getToday() {
    try {
      return await HourSuggestion.findByToday();
    } catch (error) {
      logger.error('Error obteniendo sugerencias del día:', error);
      throw error;
    }
  }

  /**
   * Obtener sugerencias por día de la semana
   */
  async getByDay(dayOfWeek) {
    try {
      return await HourSuggestion.find({ dayOfWeek, isActive: true })
        .sort({ priority: -1 });
    } catch (error) {
      logger.error(`Error obteniendo sugerencias para ${dayOfWeek}:`, error);
      throw error;
    }
  }

  /**
   * Obtener sugerencia por ID
   */
  async getById(id) {
    try {
      return await HourSuggestion.findById(id);
    } catch (error) {
      logger.error(`Error obteniendo sugerencia ${id}:`, error);
      throw error;
    }
  }

  /**
   * Crear nueva sugerencia
   */
  async create(suggestionData) {
    try {
      const suggestion = new HourSuggestion(suggestionData);
      return await suggestion.save();
    } catch (error) {
      logger.error('Error creando sugerencia:', error);
      throw error;
    }
  }

  /**
   * Actualizar sugerencia
   */
  async update(id, suggestionData) {
    try {
      return await HourSuggestion.findByIdAndUpdate(
        id,
        { $set: suggestionData },
        { new: true, runValidators: true }
      );
    } catch (error) {
      logger.error(`Error actualizando sugerencia ${id}:`, error);
      throw error;
    }
  }

  /**
   * Eliminar sugerencia
   */
  async delete(id) {
    try {
      return await HourSuggestion.findByIdAndDelete(id);
    } catch (error) {
      logger.error(`Error eliminando sugerencia ${id}:`, error);
      throw error;
    }
  }

  /**
   * Alternar estado activo/inactivo
   */
  async toggleActive(id) {
    try {
      const suggestion = await this.getById(id);
      if (!suggestion) {
        throw new Error('Sugerencia no encontrada');
      }
      suggestion.isActive = !suggestion.isActive;
      return await suggestion.save();
    } catch (error) {
      logger.error(`Error alternando estado de sugerencia ${id}:`, error);
      throw error;
    }
  }

  /**
   * Crear sugerencias por defecto (seed)
   */
  async seedDefault() {
    try {
      const count = await HourSuggestion.countDocuments();
      if (count > 0) {
        logger.info('⏭️  Ya existen sugerencias de horarios, saltando seed');
        return;
      }

      const defaultSuggestions = [
        {
          dayOfWeek: 'lunes',
          suggestedHours: ['7:00-9:00', '12:00-14:00', '17:00-19:00'],
          reason: 'Horarios con menor ocupación estadística',
          priority: 8,
          isActive: true
        },
        {
          dayOfWeek: 'martes',
          suggestedHours: ['7:30-9:30', '13:00-15:00', '18:00-20:00'],
          reason: 'Horarios con menor ocupación estadística',
          priority: 8,
          isActive: true
        },
        {
          dayOfWeek: 'miércoles',
          suggestedHours: ['7:00-9:00', '12:30-14:30', '17:30-19:30'],
          reason: 'Horarios con menor ocupación estadística',
          priority: 8,
          isActive: true
        },
        {
          dayOfWeek: 'jueves',
          suggestedHours: ['7:30-9:30', '13:00-15:00', '18:00-20:00'],
          reason: 'Horarios con menor ocupación estadística',
          priority: 8,
          isActive: true
        },
        {
          dayOfWeek: 'viernes',
          suggestedHours: ['7:00-9:00', '12:00-14:00'],
          reason: 'Viernes tiende a tener menor ocupación',
          priority: 7,
          isActive: true
        },
        {
          dayOfWeek: 'sábado',
          suggestedHours: ['8:00-12:00', '14:00-18:00'],
          reason: 'Fines de semana con baja ocupación',
          priority: 9,
          isActive: true
        },
        {
          dayOfWeek: 'domingo',
          suggestedHours: ['8:00-12:00', '14:00-18:00'],
          reason: 'Fines de semana con baja ocupación',
          priority: 9,
          isActive: true
        }
      ];

      await HourSuggestion.insertMany(defaultSuggestions);
      logger.info(`✅ ${defaultSuggestions.length} sugerencias de horarios creadas por defecto`);
    } catch (error) {
      logger.error('Error creando sugerencias por defecto:', error);
      throw error;
    }
  }
}

module.exports = HourSuggestionRepository;

