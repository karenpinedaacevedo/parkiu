/**
 * Query para obtener alertas activas del sistema
 */
class GetAlertsQuery {
  constructor({ limit = 20 } = {}) {
    this.limit = limit;
  }
}

module.exports = GetAlertsQuery;

