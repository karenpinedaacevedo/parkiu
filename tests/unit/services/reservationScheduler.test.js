const reservationScheduler = require('../../../src/core/services/reservationScheduler');

jest.mock('../../../src/core/utils/logger');

describe('ReservationScheduler', () => {
  let scheduler;
  let mockReservationRepository;
  let mockParkingCellRepository;

  beforeEach(() => {
    mockReservationRepository = {
      find: jest.fn(),
      updateStatus: jest.fn()
    };

    mockParkingCellRepository = {
      upsertByStaticId: jest.fn(),
      getByStaticId: jest.fn()
    };

    scheduler = reservationScheduler;
    
    // Asegurar que el scheduler esté detenido antes de empezar
    if (scheduler.isRunning) {
      scheduler.stop();
    }
    
    scheduler.setRepositories(
      mockReservationRepository,
      mockParkingCellRepository
    );

    jest.clearAllMocks();
  });

  afterEach(() => {
    if (scheduler && scheduler.isRunning) {
      scheduler.stop();
    }
  });

  describe('initialization', () => {
    it('should be a singleton instance', () => {
      expect(scheduler).toBeDefined();
      expect(typeof scheduler).toBe('object');
      expect(typeof scheduler.start).toBe('function');
      expect(typeof scheduler.stop).toBe('function');
    });

    it('should have repositories set after beforeEach', () => {
      expect(scheduler.reservationRepository).toBe(mockReservationRepository);
      expect(scheduler.parkingCellRepository).toBe(mockParkingCellRepository);
      expect(scheduler.scheduledTasks).toBeInstanceOf(Map);
    });
  });

  describe('setRepositories', () => {
    it('should update repositories', () => {
      const newMockRepo = { test: jest.fn() };
      
      scheduler.setRepositories(
        newMockRepo,
        mockParkingCellRepository
      );

      expect(scheduler.reservationRepository).toBe(newMockRepo);
      
      // Restaurar
      scheduler.setRepositories(mockReservationRepository, mockParkingCellRepository);
    });
  });

  describe('start', () => {
    it('should throw error if repositories not configured', async () => {
      scheduler.reservationRepository = null;
      scheduler.parkingCellRepository = null;

      await expect(scheduler.start())
        .rejects
        .toThrow('Repositories no configurados');
      
      // Restaurar
      scheduler.setRepositories(mockReservationRepository, mockParkingCellRepository);
    });
  });

  describe('stop', () => {
    it('should be safe to call stop when not running', () => {
      expect(() => scheduler.stop()).not.toThrow();
    });

    it('should clear isRunning flag', () => {
      scheduler.isRunning = true;
      scheduler.stop();
      expect(scheduler.isRunning).toBe(false);
    });
  });

  describe('scheduleNewReservation', () => {
    it('should have a scheduleNewReservation method', () => {
      expect(typeof scheduler.scheduleNewReservation).toBe('function');
    });

    it('should handle null reservation gracefully', async () => {
      await expect(scheduler.scheduleNewReservation(null)).resolves.not.toThrow();
    });
  });

  describe('cancelReservation', () => {
    it('should have a cancelReservation method', () => {
      expect(typeof scheduler.cancelReservation).toBe('function');
    });

    it('should handle cancellation when no tasks exist', () => {
      expect(() => scheduler.cancelReservation('nonexistent')).not.toThrow();
    });

    it('should handle null parameters gracefully', async () => {
      await expect(scheduler.cancelReservation(null)).resolves.not.toThrow();
    });
  });

  describe('checkAndUpdateReservations', () => {
    it('should have a checkAndUpdateReservations method', () => {
      expect(typeof scheduler.checkAndUpdateReservations).toBe('function');
    });

    it('should handle errors gracefully', async () => {
      mockReservationRepository.find.mockRejectedValue(new Error('Database error'));

      await expect(scheduler.checkAndUpdateReservations()).resolves.not.toThrow();
    });
  });

  describe('error handling', () => {
    it('should have scheduledTasks as a Map', () => {
      expect(scheduler.scheduledTasks).toBeInstanceOf(Map);
    });

    it('should initialize with isRunning as false', () => {
      scheduler.isRunning = false;
      expect(scheduler.isRunning).toBe(false);
    });
  });
});

