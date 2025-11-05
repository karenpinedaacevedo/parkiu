class GetReservationsHandler {
  constructor(reservationRepository) {
    this.reservationRepository = reservationRepository;
  }

  async handle(query) {
    const filters = {
      status: query.status,
      priority: query.priority,
      userId: query.userId,
      cellId: query.cellId,
      dateFrom: query.dateFrom,
      dateTo: query.dateTo,
      search: query.search
    };

    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 10;

    // Obtener todas las reservas con filtros
    const allReservations = await this.reservationRepository.getAll(filters);
    
    // Calcular paginación
    const total = allReservations.length;
    const skip = (page - 1) * limit;
    const paginatedReservations = allReservations.slice(skip, skip + limit);

    return {
      data: paginatedReservations,
      total,
      page,
      limit
    };
  }
}

module.exports = GetReservationsHandler;



