const HistoricalRecordRepository = require('../../../src/infrastructure/repositories/historicalRecordRepository');
const HistoricalRecord = require('../../../src/infrastructure/database/models/HistoricalRecord');

jest.mock('../../../src/infrastructure/database/models/HistoricalRecord');

describe('HistoricalRecordRepository', () => {
  let repository;

  beforeEach(() => {
    repository = new HistoricalRecordRepository();
    jest.clearAllMocks();
  });

  describe('getAll', () => {
    it('should get all historical records', async () => {
      const mockRecords = [
        { _id: '1', id: 'A1', status: 'ocupado' },
        { _id: '2', id: 'A2', status: 'disponible' }
      ];

      HistoricalRecord.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockRecords)
      });

      const result = await repository.getAll();

      expect(HistoricalRecord.find).toHaveBeenCalledWith();
      expect(result).toEqual(mockRecords);
    });

    it('should sort by createdDate desc', async () => {
      const mockSort = jest.fn().mockReturnThis();
      
      HistoricalRecord.find.mockReturnValue({
        sort: mockSort,
        lean: jest.fn().mockResolvedValue([])
      });

      await repository.getAll();

      expect(mockSort).toHaveBeenCalledWith({ createdDate: -1 });
    });

    it('should handle errors', async () => {
      HistoricalRecord.find.mockImplementation(() => {
        throw new Error('Database error');
      });

      await expect(repository.getAll())
        .rejects
        .toThrow('Error obteniendo registros históricos: Database error');
    });
  });

  describe('create', () => {
    it('should create new historical record', async () => {
      const recordData = {
        id: 'A1',
        status: 'ocupado',
        startTime: new Date()
      };

      const mockSave = jest.fn().mockResolvedValue({
        ...recordData,
        _id: '1',
        toObject: jest.fn().mockReturnValue({ ...recordData, _id: '1' })
      });

      HistoricalRecord.mockImplementation(() => ({
        ...recordData,
        save: mockSave
      }));

      const result = await repository.create(recordData);

      expect(HistoricalRecord).toHaveBeenCalledWith(recordData);
      expect(mockSave).toHaveBeenCalled();
      expect(result._id).toBe('1');
    });

    it('should handle errors', async () => {
      const mockSave = jest.fn().mockRejectedValue(new Error('Validation error'));
      
      HistoricalRecord.mockImplementation(() => ({
        save: mockSave
      }));

      await expect(repository.create({}))
        .rejects
        .toThrow('Error creando registro histórico: Validation error');
    });
  });

  describe('getById', () => {
    it('should get record by id', async () => {
      const mockRecord = {
        _id: '507f1f77bcf86cd799439011',
        id: 'A1',
        status: 'ocupado'
      };

      HistoricalRecord.findById.mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockRecord)
      });

      const result = await repository.getById('507f1f77bcf86cd799439011');

      expect(HistoricalRecord.findById).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
      expect(result).toEqual(mockRecord);
    });

    it('should return null if not found', async () => {
      HistoricalRecord.findById.mockReturnValue({
        lean: jest.fn().mockResolvedValue(null)
      });

      const result = await repository.getById('nonexistent');

      expect(result).toBeNull();
    });

    it('should handle errors', async () => {
      HistoricalRecord.findById.mockImplementation(() => {
        throw new Error('Invalid ID');
      });

      await expect(repository.getById('invalid'))
        .rejects
        .toThrow('Error obteniendo registro histórico por ID: Invalid ID');
    });
  });

  describe('getByCellId', () => {
    it('should get records by cell id', async () => {
      const mockRecords = [
        { _id: '1', id: 'A1', startTime: new Date('2025-11-04T10:00:00') },
        { _id: '2', id: 'A1', startTime: new Date('2025-11-03T10:00:00') }
      ];

      HistoricalRecord.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockRecords)
      });

      const result = await repository.getByCellId('A1');

      expect(HistoricalRecord.find).toHaveBeenCalledWith({ id: 'A1' });
      expect(result).toEqual(mockRecords);
    });

    it('should sort by startTime desc', async () => {
      const mockSort = jest.fn().mockReturnThis();
      
      HistoricalRecord.find.mockReturnValue({
        sort: mockSort,
        lean: jest.fn().mockResolvedValue([])
      });

      await repository.getByCellId('A1');

      expect(mockSort).toHaveBeenCalledWith({ startTime: -1 });
    });

    it('should handle errors', async () => {
      HistoricalRecord.find.mockImplementation(() => {
        throw new Error('Database error');
      });

      await expect(repository.getByCellId('A1'))
        .rejects
        .toThrow('Error obteniendo registros por celda: Database error');
    });
  });

  describe('updateLastOpenRecord', () => {
    it('should update last open record', async () => {
      const cellId = 'A1';
      const endTime = new Date('2025-11-04T12:00:00');
      
      const mockUpdated = {
        _id: '1',
        id: cellId,
        endTime,
        duration: expect.any(Number)
      };

      HistoricalRecord.findOneAndUpdate.mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockUpdated)
      });

      const result = await repository.updateLastOpenRecord(cellId, endTime);

      expect(HistoricalRecord.findOneAndUpdate).toHaveBeenCalledWith(
        { id: cellId, endTime: null },
        { endTime, duration: expect.any(Number) },
        { sort: { startTime: -1 }, new: true }
      );
      expect(result).toEqual(mockUpdated);
    });

    it('should return null if no open record found', async () => {
      HistoricalRecord.findOneAndUpdate.mockReturnValue({
        lean: jest.fn().mockResolvedValue(null)
      });

      const result = await repository.updateLastOpenRecord('A1', new Date());

      expect(result).toBeNull();
    });

    it('should handle errors', async () => {
      HistoricalRecord.findOneAndUpdate.mockImplementation(() => {
        throw new Error('Update failed');
      });

      await expect(repository.updateLastOpenRecord('A1', new Date()))
        .rejects
        .toThrow('Error actualizando último registro abierto: Update failed');
    });
  });

  describe('getOpenRecords', () => {
    it('should get all open records', async () => {
      const mockRecords = [
        { _id: '1', id: 'A1', endTime: null },
        { _id: '2', id: 'A2', endTime: null }
      ];

      HistoricalRecord.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockRecords)
      });

      const result = await repository.getOpenRecords();

      expect(HistoricalRecord.find).toHaveBeenCalledWith({ endTime: null });
      expect(result).toEqual(mockRecords);
    });

    it('should sort by startTime desc', async () => {
      const mockSort = jest.fn().mockReturnThis();
      
      HistoricalRecord.find.mockReturnValue({
        sort: mockSort,
        lean: jest.fn().mockResolvedValue([])
      });

      await repository.getOpenRecords();

      expect(mockSort).toHaveBeenCalledWith({ startTime: -1 });
    });

    it('should handle errors', async () => {
      HistoricalRecord.find.mockImplementation(() => {
        throw new Error('Database error');
      });

      await expect(repository.getOpenRecords())
        .rejects
        .toThrow('Error obteniendo registros abiertos: Database error');
    });
  });

  describe('getByDateRange', () => {
    it('should get records by date range', async () => {
      const startDate = new Date('2025-11-01');
      const endDate = new Date('2025-11-30');
      
      const mockRecords = [
        { _id: '1', startTime: new Date('2025-11-15') },
        { _id: '2', startTime: new Date('2025-11-10') }
      ];

      HistoricalRecord.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockRecords)
      });

      const result = await repository.getByDateRange(startDate, endDate);

      expect(HistoricalRecord.find).toHaveBeenCalledWith({
        startTime: {
          $gte: startDate,
          $lte: endDate
        }
      });
      expect(result).toEqual(mockRecords);
    });

    it('should sort by startTime desc', async () => {
      const mockSort = jest.fn().mockReturnThis();
      
      HistoricalRecord.find.mockReturnValue({
        sort: mockSort,
        lean: jest.fn().mockResolvedValue([])
      });

      await repository.getByDateRange(new Date(), new Date());

      expect(mockSort).toHaveBeenCalledWith({ startTime: -1 });
    });

    it('should handle errors', async () => {
      HistoricalRecord.find.mockImplementation(() => {
        throw new Error('Database error');
      });

      await expect(repository.getByDateRange(new Date(), new Date()))
        .rejects
        .toThrow('Error obteniendo registros por rango de fecha: Database error');
    });
  });

  describe('getByStatus', () => {
    it('should get records by status', async () => {
      const mockRecords = [
        { _id: '1', status: 'ocupado' },
        { _id: '2', status: 'ocupado' }
      ];

      HistoricalRecord.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockRecords)
      });

      const result = await repository.getByStatus('ocupado');

      expect(HistoricalRecord.find).toHaveBeenCalledWith({ status: 'ocupado' });
      expect(result).toEqual(mockRecords);
    });

    it('should sort by startTime desc', async () => {
      const mockSort = jest.fn().mockReturnThis();
      
      HistoricalRecord.find.mockReturnValue({
        sort: mockSort,
        lean: jest.fn().mockResolvedValue([])
      });

      await repository.getByStatus('disponible');

      expect(mockSort).toHaveBeenCalledWith({ startTime: -1 });
    });

    it('should handle errors', async () => {
      HistoricalRecord.find.mockImplementation(() => {
        throw new Error('Database error');
      });

      await expect(repository.getByStatus('ocupado'))
        .rejects
        .toThrow('Error obteniendo registros por estado: Database error');
    });
  });

  describe('getStatistics', () => {
    it('should get statistics for all cells', async () => {
      const mockStats = [
        { _id: 'ocupado', count: 100, totalDuration: 5000, avgDuration: 50 },
        { _id: 'disponible', count: 50, totalDuration: 2500, avgDuration: 50 }
      ];

      HistoricalRecord.aggregate = jest.fn().mockResolvedValue(mockStats);

      const result = await repository.getStatistics();

      expect(HistoricalRecord.aggregate).toHaveBeenCalledWith([
        { $match: {} },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalDuration: { $sum: '$duration' },
            avgDuration: { $avg: '$duration' }
          }
        }
      ]);
      expect(result).toEqual(mockStats);
    });

    it('should get statistics for specific cell', async () => {
      const mockStats = [
        { _id: 'ocupado', count: 20, totalDuration: 1000, avgDuration: 50 }
      ];

      HistoricalRecord.aggregate = jest.fn().mockResolvedValue(mockStats);

      const result = await repository.getStatistics('A1');

      expect(HistoricalRecord.aggregate).toHaveBeenCalledWith([
        { $match: { id: 'A1' } },
        expect.any(Object)
      ]);
      expect(result).toEqual(mockStats);
    });

    it('should handle errors', async () => {
      HistoricalRecord.aggregate = jest.fn().mockRejectedValue(new Error('Aggregation error'));

      await expect(repository.getStatistics())
        .rejects
        .toThrow('Error obteniendo estadísticas: Aggregation error');
    });
  });

  describe('deleteOldRecords', () => {
    it('should delete old records with default 90 days', async () => {
      HistoricalRecord.deleteMany.mockResolvedValue({ deletedCount: 50 });

      const result = await repository.deleteOldRecords();

      expect(HistoricalRecord.deleteMany).toHaveBeenCalledWith({
        createdDate: { $lt: expect.any(Date) }
      });
      expect(result).toBe(50);
    });

    it('should delete old records with custom days', async () => {
      HistoricalRecord.deleteMany.mockResolvedValue({ deletedCount: 30 });

      const result = await repository.deleteOldRecords(60);

      const callArgs = HistoricalRecord.deleteMany.mock.calls[0][0];
      const cutoffDate = callArgs.createdDate.$lt;
      const expectedCutoff = new Date();
      expectedCutoff.setDate(expectedCutoff.getDate() - 60);
      
      expect(cutoffDate.getDate()).toBeCloseTo(expectedCutoff.getDate(), 0);
      expect(result).toBe(30);
    });

    it('should return 0 if no old records', async () => {
      HistoricalRecord.deleteMany.mockResolvedValue({ deletedCount: 0 });

      const result = await repository.deleteOldRecords();

      expect(result).toBe(0);
    });

    it('should handle errors', async () => {
      HistoricalRecord.deleteMany.mockRejectedValue(new Error('Delete failed'));

      await expect(repository.deleteOldRecords())
        .rejects
        .toThrow('Error eliminando registros antiguos: Delete failed');
    });
  });

  describe('count', () => {
    it('should count all records', async () => {
      HistoricalRecord.countDocuments.mockResolvedValue(250);

      const result = await repository.count();

      expect(HistoricalRecord.countDocuments).toHaveBeenCalledWith();
      expect(result).toBe(250);
    });

    it('should return 0 if no records', async () => {
      HistoricalRecord.countDocuments.mockResolvedValue(0);

      const result = await repository.count();

      expect(result).toBe(0);
    });

    it('should handle errors', async () => {
      HistoricalRecord.countDocuments.mockRejectedValue(new Error('Database error'));

      await expect(repository.count())
        .rejects
        .toThrow('Error contando registros históricos: Database error');
    });
  });

  describe('getActiveReservationsToday', () => {
    it('should get active reservations for today', async () => {
      const startOfDay = new Date('2025-11-04T00:00:00');
      const endOfDay = new Date('2025-11-04T23:59:59');
      
      const mockReservations = [
        { _id: '1', fechaInicio: new Date('2025-11-04T10:00:00'), fechaFinalizacion: null },
        { _id: '2', fechaInicio: new Date('2025-11-04T14:00:00'), fechaFinalizacion: null }
      ];

      HistoricalRecord.find.mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockReservations)
      });

      const result = await repository.getActiveReservationsToday(startOfDay, endOfDay);

      expect(HistoricalRecord.find).toHaveBeenCalledWith({
        fechaInicio: { $gte: startOfDay, $lt: endOfDay },
        fechaFinalizacion: null
      });
      expect(result).toEqual(mockReservations);
    });

    it('should return empty array if no active reservations', async () => {
      HistoricalRecord.find.mockReturnValue({
        lean: jest.fn().mockResolvedValue([])
      });

      const result = await repository.getActiveReservationsToday(new Date(), new Date());

      expect(result).toEqual([]);
    });

    it('should handle errors', async () => {
      HistoricalRecord.find.mockImplementation(() => {
        throw new Error('Database error');
      });

      await expect(repository.getActiveReservationsToday(new Date(), new Date()))
        .rejects
        .toThrow('Error obteniendo reservas activas hoy: Database error');
    });
  });
});
