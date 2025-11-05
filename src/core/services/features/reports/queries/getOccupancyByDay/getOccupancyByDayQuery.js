/**
 * Query para obtener ocupación por día
 */
class GetOccupancyByDayQuery {
  constructor({ inicio, fin } = {}) {
    this.inicio = inicio; // Fecha de inicio o undefined para últimos 7 días
    this.fin = fin; // Fecha de fin o undefined para hoy
  }
}

module.exports = GetOccupancyByDayQuery;

