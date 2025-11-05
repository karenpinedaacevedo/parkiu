/**
 * Query para obtener ocupación por hora
 */
class GetOccupancyByHourQuery {
  constructor({ fecha } = {}) {
    this.fecha = fecha; // Fecha específica o undefined para hoy
  }
}

module.exports = GetOccupancyByHourQuery;

