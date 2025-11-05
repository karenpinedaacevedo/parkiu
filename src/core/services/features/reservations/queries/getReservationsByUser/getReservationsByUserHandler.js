class GetReservationsByUserHandler {
  constructor(reservationRepository) {
    this.reservationRepository = reservationRepository;
  }

  async handle(query) {
    const reservations = await this.reservationRepository.getByUserId(query.userId);
    return reservations;
  }
}

module.exports = GetReservationsByUserHandler;



