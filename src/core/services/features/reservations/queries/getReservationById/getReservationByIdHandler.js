class GetReservationByIdHandler {
  constructor(reservationRepository) {
    this.reservationRepository = reservationRepository;
  }

  async handle(query) {
    const reservation = await this.reservationRepository.getById(query.id);
    return reservation;
  }
}

module.exports = GetReservationByIdHandler;



