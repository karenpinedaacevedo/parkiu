const HourSuggestionRepository = require('../../../src/infrastructure/repositories/hourSuggestionRepository');
const HourSuggestion = require('../../../src/infrastructure/database/models/HourSuggestion');
const logger = require('../../../src/core/utils/logger');

jest.mock('../../../src/infrastructure/database/models/HourSuggestion');
jest.mock('../../../src/core/utils/logger');

describe('HourSuggestionRepository', () => {
  let repository;

  beforeEach(() => {
    repository = new HourSuggestionRepository();
    jest.clearAllMocks();
  });

  describe('getAll', () => {
    it('debe obtener todas las sugerencias ordenadas', async () => {
      const mockSuggestions = [
        { dayOfWeek: 'lunes', priority: 8, suggestedHours: ['7:00-9:00'] },
        { dayOfWeek: 'martes', priority: 7, suggestedHours: ['8:00-10:00'] }
      ];

      HourSuggestion.find.mockReturnValue({
        sort: jest.fn().mockResolvedValue(mockSuggestions)
      });

      const result = await repository.getAll();

      expect(result).toEqual(mockSuggestions);
      expect(HourSuggestion.find).toHaveBeenCalledTimes(1);
    });

    it('debe manejar errores', async () => {
      HourSuggestion.find.mockReturnValue({
        sort: jest.fn().mockRejectedValue(new Error('Database error'))
      });

      await expect(repository.getAll()).rejects.toThrow('Database error');
    });
  });

  describe('getActive', () => {
    it('debe obtener sugerencias activas', async () => {
      const mockActiveSuggestions = [
        { dayOfWeek: 'lunes', isActive: true, priority: 8 }
      ];

      HourSuggestion.findActive = jest.fn().mockResolvedValue(mockActiveSuggestions);

      const result = await repository.getActive();

      expect(result).toEqual(mockActiveSuggestions);
      expect(HourSuggestion.findActive).toHaveBeenCalled();
    });
  });

  describe('getToday', () => {
    it('debe obtener sugerencias del día actual', async () => {
      const mockTodaySuggestions = [
        { dayOfWeek: 'lunes', isActive: true }
      ];

      HourSuggestion.findByToday = jest.fn().mockResolvedValue(mockTodaySuggestions);

      const result = await repository.getToday();

      expect(result).toEqual(mockTodaySuggestions);
      expect(HourSuggestion.findByToday).toHaveBeenCalled();
    });
  });

  describe('getByDay', () => {
    it('debe obtener sugerencias por día de la semana', async () => {
      const mockSuggestions = [
        { dayOfWeek: 'lunes', isActive: true, priority: 8 }
      ];

      HourSuggestion.find.mockReturnValue({
        sort: jest.fn().mockResolvedValue(mockSuggestions)
      });

      const result = await repository.getByDay('lunes');

      expect(result).toEqual(mockSuggestions);
      expect(HourSuggestion.find).toHaveBeenCalledWith({ 
        dayOfWeek: 'lunes', 
        isActive: true 
      });
    });
  });

  describe('getById', () => {
    it('debe obtener sugerencia por ID', async () => {
      const mockSuggestion = { _id: '123', dayOfWeek: 'lunes' };
      HourSuggestion.findById.mockResolvedValue(mockSuggestion);

      const result = await repository.getById('123');

      expect(result).toEqual(mockSuggestion);
    });
  });

  describe('create', () => {
    it('debe crear una nueva sugerencia', async () => {
      const suggestionData = { 
        dayOfWeek: 'lunes', 
        suggestedHours: ['7:00-9:00'],
        priority: 8 
      };

      const mockSuggestion = { 
        ...suggestionData, 
        save: jest.fn().mockResolvedValue(true) 
      };

      HourSuggestion.mockImplementation(() => mockSuggestion);

      const result = await repository.create(suggestionData);

      expect(mockSuggestion.save).toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('debe actualizar una sugerencia', async () => {
      const updates = { priority: 9 };
      const mockUpdated = { _id: '123', priority: 9 };

      HourSuggestion.findByIdAndUpdate.mockResolvedValue(mockUpdated);

      const result = await repository.update('123', updates);

      expect(result).toEqual(mockUpdated);
      expect(HourSuggestion.findByIdAndUpdate).toHaveBeenCalledWith(
        '123',
        { $set: updates },
        { new: true, runValidators: true }
      );
    });
  });

  describe('delete', () => {
    it('debe eliminar una sugerencia', async () => {
      const mockDeleted = { _id: '123', dayOfWeek: 'lunes' };
      HourSuggestion.findByIdAndDelete.mockResolvedValue(mockDeleted);

      const result = await repository.delete('123');

      expect(result).toEqual(mockDeleted);
    });
  });

  describe('toggleActive', () => {
    it('debe alternar el estado activo/inactivo', async () => {
      const mockSuggestion = {
        _id: '123',
        isActive: true,
        save: jest.fn().mockResolvedValue(true)
      };

      HourSuggestion.findById.mockResolvedValue(mockSuggestion);

      const result = await repository.toggleActive('123');

      expect(mockSuggestion.isActive).toBe(false);
      expect(mockSuggestion.save).toHaveBeenCalled();
    });

    it('debe lanzar error si la sugerencia no existe', async () => {
      HourSuggestion.findById.mockResolvedValue(null);

      await expect(repository.toggleActive('999')).rejects.toThrow('Sugerencia no encontrada');
    });
  });

  describe('seedDefault', () => {
    it('debe crear sugerencias por defecto si no existen', async () => {
      HourSuggestion.countDocuments.mockResolvedValue(0);
      HourSuggestion.insertMany.mockResolvedValue([{ dayOfWeek: 'lunes' }]);

      await repository.seedDefault();

      expect(HourSuggestion.insertMany).toHaveBeenCalled();
      expect(logger.info).toHaveBeenCalledWith(expect.stringContaining('creadas por defecto'));
    });

    it('debe saltar seed si ya existen sugerencias', async () => {
      HourSuggestion.countDocuments.mockResolvedValue(5);

      await repository.seedDefault();

      expect(HourSuggestion.insertMany).not.toHaveBeenCalled();
      expect(logger.info).toHaveBeenCalledWith(expect.stringContaining('saltando seed'));
    });
  });
});

