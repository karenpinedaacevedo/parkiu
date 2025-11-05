const DailyStatsRepository = require('../../../src/infrastructure/repositories/dailyStatsRepository');
const DailyStats = require('../../../src/infrastructure/database/models/DailyStats');

jest.mock('../../../src/infrastructure/database/models/DailyStats');

describe('DailyStatsRepository', () => {
  let repository;

  beforeEach(() => {
    repository = new DailyStatsRepository();
    jest.clearAllMocks();
  });

  describe('upsert', () => {
    it('should insert new stats', async () => {
      const fecha = new Date('2025-11-04');
      const statsData = {
        ocupacionPromedio: 75.5,
        reservasTotales: 100,
        ingresosTotales: 50000
      };

      const mockStats = {
        fecha,
        ...statsData,
        toObject: jest.fn().mockReturnValue({ fecha, ...statsData })
      };

      DailyStats.findOneAndUpdate.mockResolvedValue(mockStats);

      const result = await repository.upsert(fecha, statsData);

      expect(DailyStats.findOneAndUpdate).toHaveBeenCalledWith(
        { fecha: expect.any(Date) },
        { $set: statsData },
        { new: true, upsert: true, runValidators: true }
      );
      expect(result).toEqual({ fecha, ...statsData });
    });

    it('should update existing stats', async () => {
      const fecha = new Date('2025-11-04');
      const statsData = { ocupacionPromedio: 80.0 };

      const mockStats = {
        fecha,
        ...statsData,
        toObject: jest.fn().mockReturnValue({ fecha, ...statsData })
      };

      DailyStats.findOneAndUpdate.mockResolvedValue(mockStats);

      const result = await repository.upsert(fecha, statsData);

      expect(result.ocupacionPromedio).toBe(80.0);
    });

    it('should normalize date to midnight', async () => {
      const fecha = new Date('2025-11-04T15:30:00Z');
      const statsData = { ocupacionPromedio: 75.5 };

      const mockStats = {
        fecha,
        ...statsData,
        toObject: jest.fn().mockReturnValue({ fecha, ...statsData })
      };

      DailyStats.findOneAndUpdate.mockResolvedValue(mockStats);

      await repository.upsert(fecha, statsData);

      const callArgs = DailyStats.findOneAndUpdate.mock.calls[0][0];
      const normalizedDate = callArgs.fecha;
      
      expect(normalizedDate.getHours()).toBe(0);
      expect(normalizedDate.getMinutes()).toBe(0);
      expect(normalizedDate.getSeconds()).toBe(0);
    });

    it('should handle errors', async () => {
      DailyStats.findOneAndUpdate.mockRejectedValue(new Error('Database error'));

      await expect(repository.upsert(new Date(), {}))
        .rejects
        .toThrow('Error guardando estadísticas: Database error');
    });
  });

  describe('getByDate', () => {
    it('should get stats by date', async () => {
      const fecha = new Date('2025-11-04');
      const mockStats = {
        fecha,
        ocupacionPromedio: 75.5,
        reservasTotales: 100
      };

      DailyStats.findOne.mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockStats)
      });

      const result = await repository.getByDate(fecha);

      expect(DailyStats.findOne).toHaveBeenCalledWith({ fecha: expect.any(Date) });
      expect(result).toEqual(mockStats);
    });

    it('should return null if not found', async () => {
      DailyStats.findOne.mockReturnValue({
        lean: jest.fn().mockResolvedValue(null)
      });

      const result = await repository.getByDate(new Date('2025-01-01'));

      expect(result).toBeNull();
    });

    it('should normalize date', async () => {
      const fecha = new Date('2025-11-04T18:45:30Z');

      DailyStats.findOne.mockReturnValue({
        lean: jest.fn().mockResolvedValue(null)
      });

      await repository.getByDate(fecha);

      const callArgs = DailyStats.findOne.mock.calls[0][0];
      const normalizedDate = callArgs.fecha;
      
      expect(normalizedDate.getHours()).toBe(0);
    });

    it('should handle errors', async () => {
      DailyStats.findOne.mockImplementation(() => {
        throw new Error('Database error');
      });

      await expect(repository.getByDate(new Date()))
        .rejects
        .toThrow('Error obteniendo estadísticas: Database error');
    });
  });

  describe('getByDateRange', () => {
    it('should get stats by date range', async () => {
      const startDate = new Date('2025-11-01');
      const endDate = new Date('2025-11-30');
      
      const mockStats = [
        { fecha: new Date('2025-11-01'), ocupacionPromedio: 70 },
        { fecha: new Date('2025-11-02'), ocupacionPromedio: 75 },
        { fecha: new Date('2025-11-03'), ocupacionPromedio: 80 }
      ];

      DailyStats.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockStats)
      });

      const result = await repository.getByDateRange(startDate, endDate);

      expect(DailyStats.find).toHaveBeenCalledWith({
        fecha: {
          $gte: expect.any(Date),
          $lte: expect.any(Date)
        }
      });
      expect(result).toEqual(mockStats);
      expect(result).toHaveLength(3);
    });

    it('should sort by date ascending', async () => {
      const mockSort = jest.fn().mockReturnThis();
      
      DailyStats.find.mockReturnValue({
        sort: mockSort,
        lean: jest.fn().mockResolvedValue([])
      });

      await repository.getByDateRange(new Date(), new Date());

      expect(mockSort).toHaveBeenCalledWith({ fecha: 1 });
    });

    it('should return empty array if no stats', async () => {
      DailyStats.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue([])
      });

      const result = await repository.getByDateRange(new Date(), new Date());

      expect(result).toEqual([]);
    });

    it('should handle errors', async () => {
      DailyStats.find.mockImplementation(() => {
        throw new Error('Database error');
      });

      await expect(repository.getByDateRange(new Date(), new Date()))
        .rejects
        .toThrow('Error obteniendo estadísticas por rango: Database error');
    });
  });

  describe('getLatest', () => {
    it('should get latest stats with default limit', async () => {
      const mockStats = Array(30).fill(null).map((_, i) => ({
        fecha: new Date(`2025-11-${String(30 - i).padStart(2, '0')}`),
        ocupacionPromedio: 75
      }));

      DailyStats.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockStats)
      });

      const result = await repository.getLatest();

      expect(DailyStats.find).toHaveBeenCalledWith({});
      expect(result).toHaveLength(30);
    });

    it('should accept custom limit', async () => {
      const mockLimit = jest.fn().mockReturnThis();
      
      DailyStats.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        limit: mockLimit,
        lean: jest.fn().mockResolvedValue([])
      });

      await repository.getLatest(10);

      expect(mockLimit).toHaveBeenCalledWith(10);
    });

    it('should sort by date descending', async () => {
      const mockSort = jest.fn().mockReturnThis();
      
      DailyStats.find.mockReturnValue({
        sort: mockSort,
        limit: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue([])
      });

      await repository.getLatest();

      expect(mockSort).toHaveBeenCalledWith({ fecha: -1 });
    });

    it('should handle errors', async () => {
      DailyStats.find.mockImplementation(() => {
        throw new Error('Database error');
      });

      await expect(repository.getLatest())
        .rejects
        .toThrow('Error obteniendo últimas estadísticas: Database error');
    });
  });

  describe('deleteByDate', () => {
    it('should delete stats by date', async () => {
      const fecha = new Date('2025-11-04');

      DailyStats.deleteOne.mockResolvedValue({ deletedCount: 1 });

      const result = await repository.deleteByDate(fecha);

      expect(DailyStats.deleteOne).toHaveBeenCalledWith({ fecha: expect.any(Date) });
      expect(result).toBe(true);
    });

    it('should return false if not found', async () => {
      DailyStats.deleteOne.mockResolvedValue({ deletedCount: 0 });

      const result = await repository.deleteByDate(new Date('2025-01-01'));

      expect(result).toBe(false);
    });

    it('should normalize date', async () => {
      const fecha = new Date('2025-11-04T20:15:45Z');

      DailyStats.deleteOne.mockResolvedValue({ deletedCount: 1 });

      await repository.deleteByDate(fecha);

      const callArgs = DailyStats.deleteOne.mock.calls[0][0];
      const normalizedDate = callArgs.fecha;
      
      expect(normalizedDate.getHours()).toBe(0);
      expect(normalizedDate.getMinutes()).toBe(0);
      expect(normalizedDate.getSeconds()).toBe(0);
    });

    it('should handle errors', async () => {
      DailyStats.deleteOne.mockRejectedValue(new Error('Database error'));

      await expect(repository.deleteByDate(new Date()))
        .rejects
        .toThrow('Error eliminando estadísticas: Database error');
    });
  });
});

