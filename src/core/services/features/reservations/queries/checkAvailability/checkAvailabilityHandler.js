class CheckAvailabilityHandler {
  constructor(reservationRepository) {
    this.reservationRepository = reservationRepository;
  }

  async handle(query) {
    const isAvailable = await this.reservationRepository.checkAvailability(
      query.cellId,
      query.startTime,
      query.endTime
    );
    return isAvailable;
  }
}

module.exports = CheckAvailabilityHandler;



