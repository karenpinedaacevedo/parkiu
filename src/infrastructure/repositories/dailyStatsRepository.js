const DailyStats = require('../database/models/DailyStats');

class DailyStatsRepository {
  /**
   * Guardar o actualizar estadísticas de un día
   */
  async upsert(fecha, statsData) {
    try {
      const fechaNormalizada = new Date(fecha);
      fechaNormalizada.setHours(0, 0, 0, 0);

      const stats = await DailyStats.findOneAndUpdate(
        { fecha: fechaNormalizada },
        { $set: statsData },
        { 
          new: true, 
          upsert: true,
          runValidators: true 
        }
      );

      return stats.toObject();
    } catch (error) {
      throw new Error(`Error guardando estadísticas: ${error.message}`);
    }
  }

  /**
   * Obtener estadísticas de un día específico
   */
  async getByDate(fecha) {
    try {
      const fechaNormalizada = new Date(fecha);
      fechaNormalizada.setHours(0, 0, 0, 0);

      const stats = await DailyStats.findOne({ fecha: fechaNormalizada }).lean();
      return stats;
    } catch (error) {
      throw new Error(`Error obteniendo estadísticas: ${error.message}`);
    }
  }

  /**
   * Obtener estadísticas de un rango de fechas
   */
  async getByDateRange(startDate, endDate) {
    try {
      const stats = await DailyStats.find({
        fecha: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      })
      .sort({ fecha: 1 })
      .lean();

      return stats;
    } catch (error) {
      throw new Error(`Error obteniendo estadísticas por rango: ${error.message}`);
    }
  }

  /**
   * Obtener últimas N estadísticas
   */
  async getLatest(limit = 30) {
    try {
      const stats = await DailyStats.find({})
        .sort({ fecha: -1 })
        .limit(limit)
        .lean();

      return stats;
    } catch (error) {
      throw new Error(`Error obteniendo últimas estadísticas: ${error.message}`);
    }
  }

  /**
   * Eliminar estadísticas de un día
   */
  async deleteByDate(fecha) {
    try {
      const fechaNormalizada = new Date(fecha);
      fechaNormalizada.setHours(0, 0, 0, 0);

      const result = await DailyStats.deleteOne({ fecha: fechaNormalizada });
      return result.deletedCount > 0;
    } catch (error) {
      throw new Error(`Error eliminando estadísticas: ${error.message}`);
    }
  }
}

module.exports = DailyStatsRepository;

