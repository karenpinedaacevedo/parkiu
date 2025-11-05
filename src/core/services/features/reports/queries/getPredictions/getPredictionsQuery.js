/**
 * Query para obtener predicciones del sistema
 */
class GetPredictionsQuery {
  constructor({ dias = 7 } = {}) {
    this.dias = Math.min(parseInt(dias), 30); // Máximo 30 días
  }
}

module.exports = GetPredictionsQuery;

