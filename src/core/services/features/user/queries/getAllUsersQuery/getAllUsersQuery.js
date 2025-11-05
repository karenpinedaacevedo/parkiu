/**
 * Query para obtener todos los usuarios con filtros y paginación
 */
class GetAllUsersQuery {
    constructor(pageSize = 10, lastVisible = null, filters = {}) {
        this.pageSize = pageSize;
        this.lastVisible = lastVisible;
        this.filters = filters; // { role, isActive, searchTerm, page, limit }
    }
}

module.exports = GetAllUsersQuery;
