class GetAuditLogsQuery {
  constructor({
    page = 1,
    limit = 50,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    userId = null,
    userEmail = null,
    action = null,
    module = null,
    success = undefined,
    startDate = null,
    endDate = null,
    search = null
  }) {
    this.page = page;
    this.limit = limit;
    this.sortBy = sortBy;
    this.sortOrder = sortOrder;
    this.userId = userId;
    this.userEmail = userEmail;
    this.action = action;
    this.module = module;
    this.success = success;
    this.startDate = startDate;
    this.endDate = endDate;
    this.search = search;
  }

  validate() {
    const errors = [];

    if (this.page < 1) {
      errors.push('La página debe ser mayor a 0');
    }

    if (this.limit < 1 || this.limit > 1000) {
      errors.push('El límite debe estar entre 1 y 1000');
    }

    const validSortFields = ['createdAt', 'action', 'module', 'userName'];
    if (!validSortFields.includes(this.sortBy)) {
      errors.push(`Campo de ordenamiento inválido. Debe ser uno de: ${validSortFields.join(', ')}`);
    }

    const validSortOrders = ['asc', 'desc'];
    if (!validSortOrders.includes(this.sortOrder)) {
      errors.push('El orden debe ser "asc" o "desc"');
    }

    return errors;
  }
}

module.exports = GetAuditLogsQuery;

