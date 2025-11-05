const AlertConfiguration = require('../database/models/AlertConfiguration');

class AlertConfigurationRepository {
  /**
   * Obtiene la configuración de alertas (única instancia)
   */
  async getConfiguration() {
    let config = await AlertConfiguration.findOne().lean();
    
    // Si no existe, crear una por defecto con estructura completa
    if (!config) {
      const newConfig = new AlertConfiguration({
        monitoringEnabled: true,
        intervalMinutes: 5,
        occupancy: {
          enabled: true,
          highThreshold: 90,
          normalThreshold: 80
        },
        devices: {
          enabled: true,
          offlineMinutes: 5,
          alertOnOffline: true,
          alertOnError: true,
          alertOnLowConfidence: false,
          lowConfidenceThreshold: 0.7
        },
        reservations: {
          enabled: true,
          alertOnExpired: true,
          alertOnNoShow: true,
          noShowMinutes: 15
        },
        // Campos legacy para retrocompatibilidad
        occupancyThreshold: 90,
        normalOccupancyThreshold: 80,
        lastModifiedBy: 'system'
      });
      config = await newConfig.save();
      return config.toObject();
    }
    
    // Migrar configuración legacy si existe
    if (!config.occupancy) {
      config.occupancy = {
        enabled: true,
        highThreshold: config.occupancyThreshold || 90,
        normalThreshold: config.normalOccupancyThreshold || 80
      };
    }
    
    if (!config.devices) {
      config.devices = {
        enabled: true,
        offlineMinutes: 5,
        alertOnOffline: true,
        alertOnError: true,
        alertOnLowConfidence: false,
        lowConfidenceThreshold: 0.7
      };
    }
    
    if (!config.reservations) {
      config.reservations = {
        enabled: true,
        alertOnExpired: true,
        alertOnNoShow: true,
        noShowMinutes: 15
      };
    }
    
    return config;
  }

  /**
   * Actualiza la configuración de alertas
   */
  async updateConfiguration(updates) {
    let config = await AlertConfiguration.findOne();
    
    if (!config) {
      config = new AlertConfiguration(updates);
    } else {
      Object.assign(config, updates);
    }
    
    config.lastModifiedDate = new Date();
    return await config.save();
  }

  /**
   * Resetea la configuración a valores por defecto
   */
  async resetConfiguration() {
    return await this.updateConfiguration({
      monitoringEnabled: true,
      intervalMinutes: 5,
      occupancy: {
        enabled: true,
        highThreshold: 90,
        normalThreshold: 80
      },
      devices: {
        enabled: true,
        offlineMinutes: 5,
        alertOnOffline: true,
        alertOnError: true,
        alertOnLowConfidence: false,
        lowConfidenceThreshold: 0.7
      },
      reservations: {
        enabled: true,
        alertOnExpired: true,
        alertOnNoShow: true,
        noShowMinutes: 15
      },
      // Campos legacy
      occupancyThreshold: 90,
      normalOccupancyThreshold: 80,
      lastModifiedBy: 'system'
    });
  }
}

module.exports = AlertConfigurationRepository;


