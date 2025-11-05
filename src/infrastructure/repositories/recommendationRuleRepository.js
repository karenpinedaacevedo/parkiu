const RecommendationRule = require('../database/models/RecommendationRule');
const logger = require('../../core/utils/logger');

class RecommendationRuleRepository {
  async create(ruleData) {
    try {
      const rule = new RecommendationRule(ruleData);
      return await rule.save();
    } catch (error) {
      logger.error('Error creating recommendation rule:', error);
      throw error;
    }
  }

  async getAll(filters = {}) {
    try {
      const query = {};
      
      if (filters.isActive !== undefined) {
        query.isActive = filters.isActive;
      }
      
      if (filters.category) {
        query.category = filters.category;
      }
      
      return await RecommendationRule.find(query)
        .sort({ priority: -1, createdDate: -1 })
        .lean();
    } catch (error) {
      logger.error('Error getting recommendation rules:', error);
      throw error;
    }
  }

  async getAllPaginated(filters = {}, page = 1, limit = 10) {
    try {
      const query = {};
      
      if (filters.isActive !== undefined) {
        query.isActive = filters.isActive;
      }
      
      if (filters.category) {
        query.category = filters.category;
      }
      
      const skip = (page - 1) * limit;
      
      const [rules, total] = await Promise.all([
        RecommendationRule.find(query)
          .sort({ priority: -1, createdDate: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        RecommendationRule.countDocuments(query)
      ]);
      
      return {
        rules,
        total
      };
    } catch (error) {
      logger.error('Error getting paginated recommendation rules:', error);
      throw error;
    }
  }

  async getById(id) {
    try {
      return await RecommendationRule.findById(id).lean();
    } catch (error) {
      logger.error('Error getting recommendation rule by id:', error);
      throw error;
    }
  }

  async update(id, updateData) {
    try {
      updateData.lastModifiedDate = new Date();
      
      return await RecommendationRule.findByIdAndUpdate(
        id,
        { $set: updateData },
        { new: true, runValidators: true }
      );
    } catch (error) {
      logger.error('Error updating recommendation rule:', error);
      throw error;
    }
  }

  async delete(id) {
    try {
      return await RecommendationRule.findByIdAndDelete(id);
    } catch (error) {
      logger.error('Error deleting recommendation rule:', error);
      throw error;
    }
  }

  async getActiveRules(category = null) {
    try {
      const query = { isActive: true };
      
      if (category) {
        query.category = category;
      }
      
      return await RecommendationRule.find(query)
        .sort({ priority: -1, createdDate: -1 });
    } catch (error) {
      logger.error('Error getting active recommendation rules:', error);
      throw error;
    }
  }

  async evaluateRules(systemState) {
    try {
      const rules = await this.getActiveRules();
      const matchedRules = [];
      
      for (const rule of rules) {
        if (rule.evaluate(systemState)) {
          matchedRules.push({
            category: rule.category,
            message: rule.generateMessage(systemState),
            priority: rule.priority,
            ruleName: rule.name
          });
        }
      }
      
      return matchedRules;
    } catch (error) {
      logger.error('Error evaluating recommendation rules:', error);
      throw error;
    }
  }

  async seedDefaultRules() {
    try {
      const existingRules = await RecommendationRule.countDocuments();
      logger.info(`🔍 Verificando reglas existentes: ${existingRules} reglas encontradas`);
      
      if (existingRules > 0) {
        logger.info('Las reglas de recomendación ya existen, saltando seed');
        return;
      }
      
      logger.info('📝 No hay reglas, iniciando seed...');
      
      const defaultRules = [
        // OPTIMIZACIÓN
        {
          name: 'Baja Ocupación - Promoción',
          description: 'Sugerir promoción cuando la ocupación es baja',
          category: 'optimizacion',
          isActive: true,
          priority: 5,
          conditions: {
            occupancyMax: 40
          },
          message: 'Promover el uso del parqueadero entre la comunidad institucional',
          createdBy: 'system'
        },
        {
          name: 'Baja Ocupación - Campañas',
          description: 'Sugerir campañas de comunicación cuando la ocupación es baja',
          category: 'optimizacion',
          isActive: true,
          priority: 5,
          conditions: {
            occupancyMax: 40
          },
          message: 'Implementar campañas de comunicación sobre disponibilidad',
          createdBy: 'system'
        },
        {
          name: 'Alta Ocupación - Sistema de Turnos',
          description: 'Sugerir sistema de turnos cuando la ocupación es muy alta',
          category: 'optimizacion',
          isActive: true,
          priority: 8,
          conditions: {
            occupancyMin: 80
          },
          message: 'Considerar sistema de reservas por turnos para gestionar alta demanda',
          createdBy: 'system'
        },
        {
          name: 'Alta Ocupación - Horarios Pico',
          description: 'Evaluar horarios cuando hay alta ocupación',
          category: 'optimizacion',
          isActive: true,
          priority: 7,
          conditions: {
            occupancyMin: 80
          },
          message: 'Evaluar horarios pico para mejor distribución del espacio',
          createdBy: 'system'
        },
        {
          name: 'Pocos Usuarios - Difusión',
          description: 'Difundir el sistema cuando hay pocos usuarios',
          category: 'optimizacion',
          isActive: true,
          priority: 6,
          conditions: {
            usersMax: 10
          },
          message: 'Difundir el sistema de parqueadero entre la comunidad institucional',
          createdBy: 'system'
        },
        {
          name: 'Alta Demanda - Recordatorios',
          description: 'Sugerir recordatorios cuando hay muchos usuarios y alta ocupación',
          category: 'optimizacion',
          isActive: true,
          priority: 4,
          conditions: {
            usersMin: 20,
            occupancyMin: 60
          },
          message: 'Considerar implementar recordatorios automáticos de reservas',
          createdBy: 'system'
        },
        
        // MANTENIMIENTO
        {
          name: 'Sistema OK - Todo Funcionando',
          description: 'Mensaje positivo cuando no hay celdas inhabilitadas',
          category: 'mantenimiento',
          isActive: true,
          priority: 3,
          conditions: {
            disabledCellsMax: 0,
            totalCellsMin: 1
          },
          message: 'Sistema funcionando correctamente - sin mantenimientos pendientes',
          createdBy: 'system'
        },
        {
          name: 'Parqueadero Grande - Inspección',
          description: 'Sugerir inspección mensual para parqueaderos grandes',
          category: 'mantenimiento',
          isActive: true,
          priority: 5,
          conditions: {
            totalCellsMin: 50
          },
          message: 'Realizar inspección general mensual del parqueadero',
          createdBy: 'system'
        },
        {
          name: 'Parqueadero Grande - Señalización',
          description: 'Verificar señalización en parqueaderos grandes',
          category: 'mantenimiento',
          isActive: true,
          priority: 4,
          conditions: {
            totalCellsMin: 50
          },
          message: 'Verificar señalización y marcado de celdas',
          createdBy: 'system'
        },
        
        // EXPANSIÓN
        {
          name: 'Ocupación Crítica - Expansión Urgente',
          description: 'Sugerir expansión urgente cuando la ocupación es crítica',
          category: 'expansion',
          isActive: true,
          priority: 10,
          conditions: {
            occupancyMin: 85
          },
          message: 'Considerar agregar {neededCells} celdas adicionales para satisfacer la demanda',
          messageTemplate: 'Considerar agregar {neededCells} celdas adicionales para satisfacer la demanda',
          createdBy: 'system'
        },
        {
          name: 'Ocupación Crítica - Evaluar Picos',
          description: 'Evaluar horarios pico para planificar expansión',
          category: 'expansion',
          isActive: true,
          priority: 9,
          conditions: {
            occupancyMin: 85
          },
          message: 'Evaluar demanda en horarios pico para planificar expansión',
          createdBy: 'system'
        },
        {
          name: 'Ocupación Media-Alta - Monitoreo',
          description: 'Monitorear cuando la ocupación empieza a subir',
          category: 'expansion',
          isActive: true,
          priority: 5,
          conditions: {
            occupancyMin: 70,
            occupancyMax: 85
          },
          message: 'Monitorear tendencias de ocupación para futura expansión',
          createdBy: 'system'
        },
        {
          name: 'Capacidad Suficiente',
          description: 'Mensaje positivo cuando la capacidad es suficiente',
          category: 'expansion',
          isActive: true,
          priority: 2,
          conditions: {
            occupancyMax: 70
          },
          message: 'Capacidad actual es suficiente para la demanda existente',
          createdBy: 'system'
        },
        {
          name: 'Muchos Usuarios - Considerar Expansión',
          description: 'Considerar expansión cuando hay muchos usuarios y alta ocupación',
          category: 'expansion',
          isActive: true,
          priority: 7,
          conditions: {
            usersMin: 50,
            occupancyMin: 60
          },
          message: 'Alta demanda de usuarios sugiere considerar expansión futura',
          createdBy: 'system'
        }
      ];
      
      await RecommendationRule.insertMany(defaultRules);
      logger.info(`✅ ${defaultRules.length} reglas de recomendación creadas por defecto`);
    } catch (error) {
      logger.error('Error seeding default recommendation rules:', error);
      throw error;
    }
  }
}

module.exports = RecommendationRuleRepository;


