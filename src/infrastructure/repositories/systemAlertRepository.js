const SystemAlert = require('../database/models/SystemAlert');

/**
 * Repository para System Alerts
 */
class SystemAlertRepository {
  /**
   * Buscar por ID
   * @param {string} id
   * @returns {Promise<Object|null>}
   */
  async findById(id) {
    try {
      const alert = await SystemAlert.findById(id).lean();
      return alert;
    } catch (error) {
      throw new Error(`Error buscando alerta: ${error.message}`);
    }
  }

  /**
   * Marcar alerta como resuelta
   * @param {string} id
   * @returns {Promise<Object>}
   */
  async markAsResolved(id) {
    try {
      const alerta = await SystemAlert.findByIdAndUpdate(
        id,
        { 
          isActive: false,
          lastModifiedDate: new Date()
        },
        { new: true }
      ).lean();
      
      if (!alerta) {
        throw new Error('Alerta no encontrada');
      }
      
      return alerta;
    } catch (error) {
      throw new Error(`Error marcando alerta como resuelta: ${error.message}`);
    }
  }

  /**
   * Obtener alertas activas
   * @param {number} limit - Límite de alertas a retornar
   * @returns {Promise<Array>}
   */
  async getActiveAlerts(limit = 20) {
    try {
      const alertas = await SystemAlert.find({ 
        isActive: true,
        $or: [
          { expiresAt: null },
          { expiresAt: { $gt: new Date() } }
        ]
      })
      .sort({ priority: -1, createdDate: -1 })
      .limit(limit)
      .lean();
      
      return alertas;
    } catch (error) {
      throw new Error(`Error obteniendo alertas activas: ${error.message}`);
    }
  }

  /**
   * Contar alertas activas
   * @returns {Promise<number>}
   */
  async countActive() {
    try {
      const count = await SystemAlert.countDocuments({ 
        isActive: true,
        $or: [
          { expiresAt: null },
          { expiresAt: { $gt: new Date() } }
        ]
      });
      
      return count;
    } catch (error) {
      throw new Error(`Error contando alertas activas: ${error.message}`);
    }
  }

  /**
   * Crear una nueva alerta
   * @param {Object} alertData
   * @returns {Promise<Object>}
   */
  async create(alertData) {
    try {
      const alert = new SystemAlert({
        ...alertData,
        createdDate: new Date(),
        lastModifiedDate: new Date()
      });
      
      await alert.save();
      return alert.toObject();
    } catch (error) {
      throw new Error(`Error creando alerta: ${error.message}`);
    }
  }

  /**
   * Alias para findById (para consistencia con otros repositories)
   * @param {string} id
   * @returns {Promise<Object|null>}
   */
  async getById(id) {
    return await this.findById(id);
  }

  /**
   * Eliminar una alerta por ID
   * @param {string} id
   * @returns {Promise<Object>}
   */
  async delete(id) {
    try {
      const alert = await SystemAlert.findByIdAndDelete(id).lean();
      
      if (!alert) {
        throw new Error('Alerta no encontrada');
      }
      
      return alert;
    } catch (error) {
      throw new Error(`Error eliminando alerta: ${error.message}`);
    }
  }

  /**
   * Actualizar una alerta por ID
   * @param {string} id
   * @param {Object} updateData
   * @returns {Promise<Object>}
   */
  async update(id, updateData) {
    try {
      const alert = await SystemAlert.findByIdAndUpdate(
        id,
        { 
          ...updateData,
          lastModifiedDate: new Date()
        },
        { new: true }
      );
      
      if (!alert) {
        throw new Error('Alerta no encontrada');
      }
      
      return alert.toObject();
    } catch (error) {
      throw new Error(`Error actualizando alerta: ${error.message}`);
    }
  }
}

module.exports = SystemAlertRepository;
