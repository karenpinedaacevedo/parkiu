/**
 * Query para obtener KPIs por período
 */
class GetKPIsByPeriodQuery {
  constructor({ period = 'day' } = {}) {
    this.period = period; // 'day' | 'week' | 'month' | 'year'
  }
}

module.exports = GetKPIsByPeriodQuery;

