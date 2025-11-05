/**
 * Command para marcar una alerta como resuelta
 */
class MarkAlertAsResolvedCommand {
  constructor(alertId) {
    this.alertId = alertId;
  }
}

module.exports = MarkAlertAsResolvedCommand;

