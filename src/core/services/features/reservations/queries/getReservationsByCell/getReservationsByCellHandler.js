class GetReservationsByCellHandler {
  constructor(reservationRepository) {
    this.reservationRepository = reservationRepository;
  }

  async handle(query) {
    const reservations = await this.reservationRepository.getByCellId(query.cellId);
    return reservations;
  }
}

module.exports = GetReservationsByCellHandler;



