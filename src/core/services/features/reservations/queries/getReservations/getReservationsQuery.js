class GetReservationsQuery {
  constructor(filters = {}) {
    this.status = filters.status;
    this.priority = filters.priority;
    this.userId = filters.userId;
    this.cellId = filters.cellId;
    this.dateFrom = filters.dateFrom;
    this.dateTo = filters.dateTo;
    this.search = filters.search;
    this.page = filters.page || 1;
    this.limit = filters.limit || 10;
  }
}

module.exports = GetReservationsQuery;



