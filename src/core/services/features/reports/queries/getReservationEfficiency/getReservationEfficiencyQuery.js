/**
 * Query para obtener eficiencia de reservas
 */
class GetReservationEfficiencyQuery {
  constructor({ fechaInicio, fechaFin } = {}) {
    this.fechaInicio = fechaInicio;
    this.fechaFin = fechaFin;
  }
}

module.exports = GetReservationEfficiencyQuery;

