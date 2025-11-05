const ReservationRepository = require('../../../src/infrastructure/repositories/reservationRepository');
const Reservation = require('../../../src/infrastructure/database/models/Reservation');
const ParkingCell = require('../../../src/infrastructure/database/models/ParkingCell');
const ReservationMapper = require('../../../src/core/services/mapping/reservationMapper');
const mongoService = require('../../../src/infrastructure/database/mongoService');

jest.mock('../../../src/infrastructure/database/models/Reservation');
jest.mock('../../../src/infrastructure/database/models/ParkingCell');
jest.mock('../../../src/core/services/mapping/reservationMapper');
jest.mock('../../../src/infrastructure/database/mongoService');

describe('ReservationRepository', () => {
  let repository;

  beforeEach(() => {
    repository = new ReservationRepository();
    jest.clearAllMocks();
  });

  describe('getAll', () => {
    it('should get all reservations without filters', async () => {
      const mockReservations = [
        { _id: 'res-1', status: 'confirmada', cellId: 'A-1' },
        { _id: 'res-2', status: 'pendiente', cellId: 'A-2' }
      ];
      const mockDomainReservations = [
        { id: 'res-1', status: 'confirmada' },
        { id: 'res-2', status: 'pendiente' }
      ];

      Reservation.find = jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockReservations)
      });

      // Mock populateCellData
      repository.populateMultipleCells = jest.fn().mockResolvedValue(mockReservations);

      ReservationMapper.toDomain = jest.fn()
        .mockReturnValueOnce(mockDomainReservations[0])
        .mockReturnValueOnce(mockDomainReservations[1]);

      const result = await repository.getAll();

      expect(Reservation.find).toHaveBeenCalledWith({});
      expect(result).toEqual(mockDomainReservations);
    });

    it('should filter by status', async () => {
      Reservation.find = jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue([])
      });
      repository.populateMultipleCells = jest.fn().mockResolvedValue([]);

      await repository.getAll({ status: 'confirmada' });

      expect(Reservation.find).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'confirmada' })
      );
    });

    it('should filter by userId', async () => {
      Reservation.find = jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue([])
      });
      repository.populateMultipleCells = jest.fn().mockResolvedValue([]);

      await repository.getAll({ userId: 'user-123' });

      expect(Reservation.find).toHaveBeenCalledWith(
        expect.objectContaining({ userId: 'user-123' })
      );
    });

    it('should filter by date range', async () => {
      Reservation.find = jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue([])
      });
      repository.populateMultipleCells = jest.fn().mockResolvedValue([]);

      const dateFrom = '2025-01-01';
      const dateTo = '2025-12-31';

      await repository.getAll({ dateFrom, dateTo });

      expect(Reservation.find).toHaveBeenCalledWith(
        expect.objectContaining({
          startTime: {
            $gte: expect.any(Date),
            $lte: expect.any(Date)
          }
        })
      );
    });

    it('should handle search filter', async () => {
      Reservation.find = jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue([])
      });
      repository.populateMultipleCells = jest.fn().mockResolvedValue([]);

      await repository.getAll({ search: 'test' });

      expect(Reservation.find).toHaveBeenCalledWith(
        expect.objectContaining({
          $or: expect.arrayContaining([
            expect.objectContaining({ userName: expect.any(Object) })
          ])
        })
      );
    });
  });

  describe('getById', () => {
    it('should get reservation by id successfully', async () => {
      const mockReservation = { _id: 'res-123', status: 'confirmada', cellId: 'A-1' };
      const mockDomainReservation = { id: 'res-123', status: 'confirmada' };

      Reservation.findById = jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockReservation)
      });
      repository.populateCellData = jest.fn().mockResolvedValue(mockReservation);
      ReservationMapper.toDomain = jest.fn().mockReturnValue(mockDomainReservation);

      const result = await repository.getById('res-123');

      expect(Reservation.findById).toHaveBeenCalledWith('res-123');
      expect(result).toEqual(mockDomainReservation);
    });

    it('should return null if reservation not found', async () => {
      Reservation.findById = jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue(null)
      });

      const result = await repository.getById('nonexistent');

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create reservation successfully', async () => {
      const reservationData = {
        userId: 'user-123',
        cellId: 'A-1',
        startTime: new Date(),
        endTime: new Date()
      };
      const savedReservation = {
        _id: 'res-new',
        ...reservationData,
        toObject: jest.fn().mockReturnValue({ _id: 'res-new', ...reservationData })
      };
      const mockDomainReservation = { id: 'res-new', ...reservationData };

      Reservation.mockImplementation(() => ({
        save: jest.fn().mockResolvedValue(savedReservation)
      }));
      repository.populateCellData = jest.fn().mockResolvedValue(savedReservation.toObject());
      ReservationMapper.toDomain = jest.fn().mockReturnValue(mockDomainReservation);

      const result = await repository.create(reservationData);

      expect(result).toEqual(mockDomainReservation);
    });
  });

  describe('update', () => {
    it('should update reservation successfully', async () => {
      const updateData = { status: 'completada' };
      const mappedData = { status: 'completada' }; // Simula el resultado del mapper
      const updatedReservation = { _id: 'res-123', status: 'completada' };
      const mockDomainReservation = { id: 'res-123', status: 'completada' };

      ReservationMapper.toUpdateData = jest.fn().mockReturnValue(mappedData);
      Reservation.findByIdAndUpdate = jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue(updatedReservation)
      });
      ReservationMapper.toDomain = jest.fn().mockReturnValue(mockDomainReservation);

      const result = await repository.update('res-123', updateData);

      expect(ReservationMapper.toUpdateData).toHaveBeenCalledWith(updateData);
      expect(Reservation.findByIdAndUpdate).toHaveBeenCalledWith(
        'res-123',
        { $set: mappedData },
        { new: true, runValidators: true }
      );
      expect(result).toEqual(mockDomainReservation);
    });

    it('should throw error if reservation not found', async () => {
      ReservationMapper.toUpdateData = jest.fn().mockReturnValue({});
      Reservation.findByIdAndUpdate = jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue(null)
      });

      await expect(repository.update('nonexistent', { status: 'completada' })).rejects.toThrow('Reserva no encontrada');
    });
  });

  describe('delete', () => {
    it('should delete reservation successfully', async () => {
      Reservation.findByIdAndDelete = jest.fn().mockResolvedValue({ _id: 'res-123' });

      const result = await repository.delete('res-123');

      expect(Reservation.findByIdAndDelete).toHaveBeenCalledWith('res-123');
      expect(result).toBe(true);
    });

    it('should throw error if reservation not found', async () => {
      Reservation.findByIdAndDelete = jest.fn().mockResolvedValue(null);

      await expect(repository.delete('nonexistent')).rejects.toThrow('Reserva no encontrada');
    });
  });

  describe('find', () => {
    it('should find reservations with query without mapping', async () => {
      const mockReservations = [{ _id: 'res-1' }];

      Reservation.find = jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockReservations)
      });

      const result = await repository.find({ status: 'confirmada' });

      expect(Reservation.find).toHaveBeenCalledWith({ status: 'confirmada' });
      // find() devuelve datos sin mappear
      expect(result).toEqual(mockReservations);
    });
  });

  describe('withTransaction', () => {
    it('should execute callback with transaction if supported', async () => {
      mongoService.supportsTransactions = jest.fn().mockReturnValue(true);
      mongoService.withTransaction = jest.fn().mockImplementation(async (callback) => {
        return await callback('mock-session');
      });

      const callback = jest.fn().mockResolvedValue('result');
      const result = await repository.withTransaction(callback);

      expect(mongoService.supportsTransactions).toHaveBeenCalled();
      expect(mongoService.withTransaction).toHaveBeenCalled();
      expect(callback).toHaveBeenCalledWith('mock-session');
      expect(result).toBe('result');
    });

    it('should execute callback without transaction if not supported', async () => {
      mongoService.supportsTransactions = jest.fn().mockReturnValue(false);

      const callback = jest.fn().mockResolvedValue('result');
      const result = await repository.withTransaction(callback);

      expect(callback).toHaveBeenCalledWith(null);
      expect(result).toBe('result');
    });
  });

  describe('populateCellData', () => {
    it('should populate cell data successfully', async () => {
      const reservation = { _id: 'res-123', cellId: 'A-1' };
      const cell = { idStatic: 'A-1', location: 'Piso 1' };

      ParkingCell.findOne = jest.fn().mockReturnValue({
        select: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(cell)
      });

      const result = await repository.populateCellData(reservation);

      expect(ParkingCell.findOne).toHaveBeenCalledWith({ idStatic: 'A-1' });
      expect(result).toEqual({
        ...reservation,
        cell
      });
    });

    it('should return reservation if cell not found', async () => {
      const reservation = { _id: 'res-123', cellId: 'nonexistent' };

      ParkingCell.findOne = jest.fn().mockReturnValue({
        select: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(null)
      });

      const result = await repository.populateCellData(reservation);

      expect(result).toEqual({
        ...reservation,
        cell: null
      });
    });

    it('should handle errors gracefully', async () => {
      const reservation = { _id: 'res-123', cellId: 'A-1' };

      ParkingCell.findOne = jest.fn().mockReturnValue({
        select: jest.fn().mockReturnThis(),
        lean: jest.fn().mockRejectedValue(new Error('DB Error'))
      });

      const result = await repository.populateCellData(reservation);

      expect(result).toEqual(reservation);
    });
  });
});
