/**
 * Query para comparar dos períodos de tiempo
 */
class GetPeriodComparisonQuery {
  constructor({ periodo1 = 'today', periodo2 = 'yesterday' } = {}) {
    this.periodo1 = periodo1; // 'today' | 'yesterday' | 'week' | 'month'
    this.periodo2 = periodo2;
  }
}

module.exports = GetPeriodComparisonQuery;

