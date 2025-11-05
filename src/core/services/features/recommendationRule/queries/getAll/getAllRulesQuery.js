class GetAllRulesQuery {
  constructor({ isActive, category, page = 1, limit = 10 } = {}) {
    this.isActive = isActive;
    this.category = category;
    this.page = parseInt(page);
    this.limit = parseInt(limit);
  }

  getFilters() {
    const filters = {};
    if (this.isActive !== undefined) {
      filters.isActive = this.isActive === 'true' || this.isActive === true;
    }
    if (this.category) {
      filters.category = this.category;
    }
    return filters;
  }
}

module.exports = GetAllRulesQuery;

