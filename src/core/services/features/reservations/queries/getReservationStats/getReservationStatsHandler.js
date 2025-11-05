class GetReservationStatsHandler {
  constructor(reservationRepository) {
    this.reservationRepository = reservationRepository;
  }

  async handle(query) {
    const stats = await this.reservationRepository.getStats();
    return stats;
  }
}

module.exports = GetReservationStatsHandler;



