/**
 * Command para actualizar la configuración de alertas
 */
class UpdateAlertConfigurationCommand {
  constructor(data) {
    this.monitoringEnabled = data.monitoringEnabled;
    this.intervalMinutes = data.intervalMinutes;
    this.occupancyThreshold = data.occupancyThreshold;
    this.normalOccupancyThreshold = data.normalOccupancyThreshold;
    this.updatedBy = data.updatedBy || 'system';
  }

  validate() {
    const errors = [];

    if (this.monitoringEnabled === undefined || this.monitoringEnabled === null) {
      errors.push('monitoringEnabled es requerido');
    }

    if (this.intervalMinutes !== undefined) {
      if (this.intervalMinutes < 1 || this.intervalMinutes > 60) {
        errors.push('intervalMinutes debe estar entre 1 y 60');
      }
    }

    if (this.occupancyThreshold !== undefined) {
      if (this.occupancyThreshold < 50 || this.occupancyThreshold > 100) {
        errors.push('occupancyThreshold debe estar entre 50 y 100');
      }
    }

    if (this.normalOccupancyThreshold !== undefined) {
      if (this.normalOccupancyThreshold < 0 || this.normalOccupancyThreshold > 100) {
        errors.push('normalOccupancyThreshold debe estar entre 0 y 100');
      }
    }

    return errors;
  }
}

module.exports = UpdateAlertConfigurationCommand;

