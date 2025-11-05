const AuditLogRepository = require('../../../src/infrastructure/repositories/auditLogRepository');
const AuditLog = require('../../../src/infrastructure/database/models/AuditLog');

jest.mock('../../../src/infrastructure/database/models/AuditLog');

describe('AuditLogRepository', () => {
  let repository;

  beforeEach(() => {
    repository = new AuditLogRepository();
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create audit log', async () => {
      const auditData = {
        userId: 'user1',
        action: 'LOGIN',
        module: 'AUTH',
        description: 'User logged in'
      };

      const mockSave = jest.fn().mockResolvedValue({ _id: '1', ...auditData });
      AuditLog.mockImplementation(() => ({
        ...auditData,
        save: mockSave
      }));

      const result = await repository.create(auditData);

      expect(AuditLog).toHaveBeenCalledWith(auditData);
      expect(mockSave).toHaveBeenCalled();
    });
  });

  describe('find', () => {
    it('should find logs with default options', async () => {
      const mockLogs = [
        { _id: '1', action: 'LOGIN' },
        { _id: '2', action: 'LOGOUT' }
      ];

      AuditLog.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockLogs)
      });

      AuditLog.countDocuments.mockResolvedValue(2);

      const result = await repository.find();

      expect(result.logs).toEqual(mockLogs);
      expect(result.pagination).toEqual({
        page: 1,
        limit: 50,
        total: 2,
        totalPages: 1
      });
    });

    it('should apply pagination options', async () => {
      AuditLog.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue([])
      });

      AuditLog.countDocuments.mockResolvedValue(100);

      const result = await repository.find({}, { page: 2, limit: 10 });

      expect(result.pagination.page).toBe(2);
      expect(result.pagination.limit).toBe(10);
      expect(result.pagination.totalPages).toBe(10);
    });

    it('should apply custom sorting', async () => {
      const mockSort = jest.fn().mockReturnThis();
      
      AuditLog.find.mockReturnValue({
        sort: mockSort,
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue([])
      });

      AuditLog.countDocuments.mockResolvedValue(0);

      await repository.find({}, { sortBy: 'action', sortOrder: 'asc' });

      expect(mockSort).toHaveBeenCalledWith({ action: 1 });
    });
  });

  describe('findById', () => {
    it('should find log by id', async () => {
      const mockLog = { _id: '507f1f77bcf86cd799439011', action: 'LOGIN' };

      AuditLog.findById.mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockLog)
      });

      const result = await repository.findById('507f1f77bcf86cd799439011');

      expect(AuditLog.findById).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
      expect(result).toEqual(mockLog);
    });

    it('should return null if not found', async () => {
      AuditLog.findById.mockReturnValue({
        lean: jest.fn().mockResolvedValue(null)
      });

      const result = await repository.findById('nonexistent');

      expect(result).toBeNull();
    });
  });

  describe('findByUser', () => {
    it('should find logs by user', async () => {
      AuditLog.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue([])
      });

      AuditLog.countDocuments.mockResolvedValue(0);

      await repository.findByUser('user123');

      expect(AuditLog.find).toHaveBeenCalledWith(
        expect.objectContaining({ userId: 'user123' })
      );
    });
  });

  describe('findByModule', () => {
    it('should find logs by module', async () => {
      AuditLog.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue([])
      });

      AuditLog.countDocuments.mockResolvedValue(0);

      await repository.findByModule('AUTH');

      expect(AuditLog.find).toHaveBeenCalledWith(
        expect.objectContaining({ module: 'AUTH' })
      );
    });
  });

  describe('findByAction', () => {
    it('should find logs by action', async () => {
      AuditLog.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue([])
      });

      AuditLog.countDocuments.mockResolvedValue(0);

      await repository.findByAction('LOGIN');

      expect(AuditLog.find).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'LOGIN' })
      );
    });
  });

  describe('findByDateRange', () => {
    it('should find logs by date range', async () => {
      const startDate = new Date('2025-01-01');
      const endDate = new Date('2025-12-31');

      AuditLog.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue([])
      });

      AuditLog.countDocuments.mockResolvedValue(0);

      const result = await repository.findByDateRange(startDate, endDate);

      expect(result.logs).toBeDefined();
      expect(result.pagination).toBeDefined();
    });
  });

  describe('countByModule', () => {
    it('should count logs by module', async () => {
      const mockResult = [
        { _id: 'AUTH', count: 150 },
        { _id: 'USER', count: 100 }
      ];

      AuditLog.aggregate.mockResolvedValue(mockResult);

      const result = await repository.countByModule();

      expect(AuditLog.aggregate).toHaveBeenCalled();
      expect(result).toEqual(mockResult);
    });
  });

  describe('countByAction', () => {
    it('should count logs by action', async () => {
      const mockResult = [
        { _id: 'LOGIN', count: 200 },
        { _id: 'LOGOUT', count: 150 }
      ];

      AuditLog.aggregate.mockResolvedValue(mockResult);

      const result = await repository.countByAction();

      expect(AuditLog.aggregate).toHaveBeenCalled();
      expect(result).toEqual(mockResult);
    });
  });

  describe('deleteOlderThan', () => {
    it('should delete old logs', async () => {
      const days = 90;

      AuditLog.deleteMany.mockResolvedValue({ deletedCount: 50 });

      const result = await repository.deleteOlderThan(days);

      expect(AuditLog.deleteMany).toHaveBeenCalledWith({
        createdAt: expect.objectContaining({ $lt: expect.any(Date) })
      });
      expect(result).toBe(50);
    });
  });

});

