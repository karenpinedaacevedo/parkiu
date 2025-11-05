const AuditLog = require('../database/models/AuditLog');

class AuditLogRepository {
  /**
   * Crea un nuevo registro de auditoría
   */
  async create(auditData) {
    const log = new AuditLog(auditData);
    return await log.save();
  }

  /**
   * Obtiene registros de auditoría con filtros y paginación
   */
  async find(filters = {}, options = {}) {
    const {
      page = 1,
      limit = 50,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = options;

    const query = this._buildQuery(filters);
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      AuditLog.find(query)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      AuditLog.countDocuments(query)
    ]);

    return {
      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Obtiene un registro por ID
   */
  async findById(id) {
    return await AuditLog.findById(id).lean();
  }

  /**
   * Obtiene registros por usuario
   */
  async findByUser(userId, options = {}) {
    return await this.find({ userId }, options);
  }

  /**
   * Obtiene registros por módulo
   */
  async findByModule(module, options = {}) {
    return await this.find({ module }, options);
  }

  /**
   * Obtiene registros por acción
   */
  async findByAction(action, options = {}) {
    return await this.find({ action }, options);
  }

  /**
   * Obtiene registros en un rango de fechas
   */
  async findByDateRange(startDate, endDate, options = {}) {
    return await this.find({ 
      createdAt: { $gte: startDate, $lte: endDate } 
    }, options);
  }

  /**
   * Cuenta registros por módulo
   */
  async countByModule() {
    return await AuditLog.aggregate([
      {
        $group: {
          _id: '$module',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);
  }

  /**
   * Cuenta registros por acción
   */
  async countByAction() {
    return await AuditLog.aggregate([
      {
        $group: {
          _id: '$action',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);
  }

  /**
   * Obtiene los usuarios más activos
   */
  async getMostActiveUsers(limit = 10) {
    return await AuditLog.aggregate([
      {
        $match: { userId: { $ne: null } }
      },
      {
        $group: {
          _id: '$userId',
          userEmail: { $first: '$userEmail' },
          userName: { $first: '$userName' },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: limit
      }
    ]);
  }

  /**
   * Elimina registros antiguos (limpieza)
   */
  async deleteOlderThan(days) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    const result = await AuditLog.deleteMany({
      createdAt: { $lt: cutoffDate }
    });
    
    return result.deletedCount;
  }

  /**
   * Construye query con filtros
   */
  _buildQuery(filters) {
    const query = {};

    if (filters.userId) {
      query.userId = filters.userId;
    }

    if (filters.userEmail) {
      query.userEmail = { $regex: filters.userEmail, $options: 'i' };
    }

    if (filters.action) {
      if (Array.isArray(filters.action)) {
        query.action = { $in: filters.action };
      } else {
        query.action = filters.action;
      }
    }

    if (filters.module) {
      if (Array.isArray(filters.module)) {
        query.module = { $in: filters.module };
      } else {
        query.module = filters.module;
      }
    }

    if (filters.success !== undefined) {
      query.success = filters.success;
    }

    if (filters.startDate || filters.endDate) {
      query.createdAt = {};
      if (filters.startDate) {
        query.createdAt.$gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        query.createdAt.$lte = new Date(filters.endDate);
      }
    }

    if (filters.search) {
      query.$or = [
        { description: { $regex: filters.search, $options: 'i' } },
        { userEmail: { $regex: filters.search, $options: 'i' } },
        { userName: { $regex: filters.search, $options: 'i' } }
      ];
    }

    return query;
  }

  /**
   * Obtiene estadísticas generales
   */
  async getStats(startDate, endDate) {
    const match = {};
    if (startDate || endDate) {
      match.createdAt = {};
      if (startDate) match.createdAt.$gte = new Date(startDate);
      if (endDate) match.createdAt.$lte = new Date(endDate);
    }

    const [byModule, byAction, total, failed] = await Promise.all([
      AuditLog.aggregate([
        { $match: match },
        { $group: { _id: '$module', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      AuditLog.aggregate([
        { $match: match },
        { $group: { _id: '$action', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      AuditLog.countDocuments(match),
      AuditLog.countDocuments({ ...match, success: false })
    ]);

    return {
      total,
      failed,
      successRate: total > 0 ? ((total - failed) / total * 100).toFixed(2) : 100,
      byModule,
      byAction
    };
  }
}

module.exports = AuditLogRepository;


