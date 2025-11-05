/**
 * Query para obtener comportamiento de usuarios
 */
class GetUserBehaviorQuery {
  constructor({ fechaInicio, fechaFin } = {}) {
    this.fechaInicio = fechaInicio;
    this.fechaFin = fechaFin;
  }
}

module.exports = GetUserBehaviorQuery;

