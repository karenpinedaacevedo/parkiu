/**
 * Query para obtener KPIs del sistema
 */
class GetKPIsQuery {
  constructor({ fechaInicio, fechaFin } = {}) {
    this.fechaInicio = fechaInicio;
    this.fechaFin = fechaFin;
  }
}

module.exports = GetKPIsQuery;
