/**
 * Query para obtener reportes de reservas
 */
class GetReservationReportsQuery {
  constructor({ fechaInicio, fechaFin } = {}) {
    this.fechaInicio = fechaInicio;
    this.fechaFin = fechaFin;
  }
}

module.exports = GetReservationReportsQuery;

