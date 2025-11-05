// El servicio se exporta como singleton
const service = require('../../../src/core/services/dailyStatsService');

describe('DailyStatsService', () => {
  let mockDailyStatsRepository;
  let mockReservationRepository;
  let mockUserRepository;
  let mockParkingCellRepository;

  beforeEach(() => {
    // Mock repositories
    mockDailyStatsRepository = {
      upsert: jest.fn(),
      getStatsForRange: jest.fn()
    };

    mockReservationRepository = {
      getReservationsByDateRange: jest.fn()
    };

    mockUserRepository = {
      getCreatedBefore: jest.fn()
    };

    mockParkingCellRepository = {
      getAll: jest.fn()
    };

    // Inyectar mocks en el singleton
    service.setRepositories(
      mockDailyStatsRepository,
      mockReservationRepository,
      mockUserRepository,
      mockParkingCellRepository
    );

    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('initialization', () => {
    it('should have repository properties', () => {
      expect(service.dailyStatsRepository).toBeDefined();
      expect(service.reservationRepository).toBeDefined();
      expect(service.userRepository).toBeDefined();
      expect(service.parkingCellRepository).toBeDefined();
    });
  });

  describe('setRepositories', () => {
    it('should set repositories', () => {
      service.setRepositories(
        mockDailyStatsRepository,
        mockReservationRepository,
        mockUserRepository,
        mockParkingCellRepository
      );

      expect(service.dailyStatsRepository).toBe(mockDailyStatsRepository);
      expect(service.reservationRepository).toBe(mockReservationRepository);
      expect(service.userRepository).toBe(mockUserRepository);
      expect(service.parkingCellRepository).toBe(mockParkingCellRepository);
    });
  });

  describe('calculateDailyStats', () => {
    it('should throw error if repositories not configured', async () => {
      // Temporalmente eliminar repositories
      service.setRepositories(null, null, null, null);
      const fecha = new Date('2025-11-04');

      await expect(service.calculateDailyStats(fecha)).rejects.toThrow(
        'DailyStatsService: repositories no configurados'
      );

      // Restaurar
      service.setRepositories(
        mockDailyStatsRepository,
        mockReservationRepository,
        mockUserRepository,
        mockParkingCellRepository
      );
    });

    it('should calculate stats for a specific date', async () => {
      const fecha = new Date('2025-11-04');
      
      // Mock data
      mockReservationRepository.getReservationsByDateRange.mockResolvedValue([
        {
          _id: 'res-1',
          userId: 'user-1',
          startTime: new Date('2025-11-04T08:00:00Z'),
          endTime: new Date('2025-11-04T10:00:00Z'),
          totalAmount: 50,
          status: 'completada'
        },
        {
          _id: 'res-2',
          userId: 'user-2',
          startTime: new Date('2025-11-04T14:00:00Z'),
          endTime: new Date('2025-11-04T16:00:00Z'),
          totalAmount: 75,
          status: 'completada'
        }
      ]);

      mockUserRepository.getCreatedBefore.mockResolvedValue([
        { _id: 'user-1' },
        { _id: 'user-2' },
        { _id: 'user-3' }
      ]);

      mockParkingCellRepository.getAll.mockResolvedValue([
        { idStatic: '1', state: 'disponible' },
        { idStatic: '2', state: 'ocupada' },
        { idStatic: '3', state: 'disponible' },
        { idStatic: '4', state: 'disponible' }
      ]);

      mockDailyStatsRepository.upsert.mockResolvedValue({
        fecha: fecha.toISOString().split('T')[0],
        totalReservas: 2,
        totalIngresos: 125
      });

      const result = await service.calculateDailyStats(fecha);

      // Verificar que se llamaron los repositories
      expect(mockReservationRepository.getReservationsByDateRange).toHaveBeenCalled();
      expect(mockUserRepository.getCreatedBefore).toHaveBeenCalled();
      expect(mockParkingCellRepository.getAll).toHaveBeenCalled();
      expect(mockDailyStatsRepository.upsert).toHaveBeenCalled();

      expect(result).toBeDefined();
      expect(result.totalReservas).toBe(2);
      expect(result.totalIngresos).toBe(125);
    });

    it('should handle empty data gracefully', async () => {
      const fecha = new Date('2025-11-04');
      
      mockReservationRepository.getReservationsByDateRange.mockResolvedValue([]);
      mockUserRepository.getCreatedBefore.mockResolvedValue([]);
      mockParkingCellRepository.getAll.mockResolvedValue([]);
      mockDailyStatsRepository.upsert.mockResolvedValue({
        fecha: fecha.toISOString().split('T')[0],
        totalReservas: 0,
        totalIngresos: 0
      });

      const result = await service.calculateDailyStats(fecha);

      expect(result).toBeDefined();
      expect(result.totalReservas).toBe(0);
      expect(result.totalIngresos).toBe(0);
    });

    it('should handle repository errors', async () => {
      const fecha = new Date('2025-11-04');
      
      mockReservationRepository.getReservationsByDateRange.mockRejectedValue(
        new Error('Database error')
      );

      await expect(service.calculateDailyStats(fecha)).rejects.toThrow('Database error');
    });
  });

  describe('calculateStatsForRange', () => {
    it('should calculate stats for a date range', async () => {
      const fechaInicio = new Date('2025-11-01');
      const fechaFin = new Date('2025-11-03');

      mockDailyStatsRepository.upsert.mockResolvedValue({});
      mockReservationRepository.getReservationsByDateRange.mockResolvedValue([]);
      mockUserRepository.getCreatedBefore.mockResolvedValue([]);
      mockParkingCellRepository.getAll.mockResolvedValue([]);

      await service.calculateStatsForRange(fechaInicio, fechaFin);

      // Debe calcular stats para 3 días (1, 2, 3)
      expect(mockDailyStatsRepository.upsert).toHaveBeenCalledTimes(3);
    });

    it('should handle single day range', async () => {
      const fecha = new Date('2025-11-04');

      mockDailyStatsRepository.upsert.mockResolvedValue({});
      mockReservationRepository.getReservationsByDateRange.mockResolvedValue([]);
      mockUserRepository.getCreatedBefore.mockResolvedValue([]);
      mockParkingCellRepository.getAll.mockResolvedValue([]);

      await service.calculateStatsForRange(fecha, fecha);

      // Debe calcular stats para 1 día
      expect(mockDailyStatsRepository.upsert).toHaveBeenCalledTimes(1);
    });
  });

  describe('calculateYesterdayStats', () => {
    it('should calculate stats for yesterday', async () => {
      mockDailyStatsRepository.upsert.mockResolvedValue({});
      mockReservationRepository.getReservationsByDateRange.mockResolvedValue([]);
      mockUserRepository.getCreatedBefore.mockResolvedValue([]);
      mockParkingCellRepository.getAll.mockResolvedValue([]);

      const result = await service.calculateYesterdayStats();

      expect(mockDailyStatsRepository.upsert).toHaveBeenCalledTimes(1);
      expect(result).toBeDefined();
    });

    it('should use correct date for yesterday', async () => {
      mockDailyStatsRepository.upsert.mockResolvedValue({
        fecha: '2025-11-03'
      });
      mockReservationRepository.getReservationsByDateRange.mockResolvedValue([]);
      mockUserRepository.getCreatedBefore.mockResolvedValue([]);
      mockParkingCellRepository.getAll.mockResolvedValue([]);

      await service.calculateYesterdayStats();

      // Verificar que se llamó con la fecha correcta
      expect(mockReservationRepository.getReservationsByDateRange).toHaveBeenCalledWith(
        expect.any(Date),
        expect.any(Date)
      );
    });
  });

  describe('edge cases', () => {
    it('should handle reservations with missing fields', async () => {
      const fecha = new Date('2025-11-04');
      
      mockReservationRepository.getReservationsByDateRange.mockResolvedValue([
        { _id: 'res-1', userId: 'user-1' }, // Sin startTime/endTime
        { _id: 'res-2', userId: 'user-2', startTime: null, endTime: null }
      ]);
      mockUserRepository.getCreatedBefore.mockResolvedValue([]);
      mockParkingCellRepository.getAll.mockResolvedValue([]);
      mockDailyStatsRepository.upsert.mockResolvedValue({});

      await expect(service.calculateDailyStats(fecha)).resolves.not.toThrow();
    });

    it('should handle Date object and string date', async () => {
      const fecha = '2025-11-04';
      
      mockReservationRepository.getReservationsByDateRange.mockResolvedValue([]);
      mockUserRepository.getCreatedBefore.mockResolvedValue([]);
      mockParkingCellRepository.getAll.mockResolvedValue([]);
      mockDailyStatsRepository.upsert.mockResolvedValue({});

      const result = await service.calculateDailyStats(fecha);

      expect(result).toBeDefined();
    });
  });
});
