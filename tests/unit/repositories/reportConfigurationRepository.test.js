const ReportConfigurationRepository = require('../../../src/infrastructure/repositories/reportConfigurationRepository');
const ReportConfiguration = require('../../../src/core/domain/models/ReportConfiguration');
const logger = require('../../../src/core/utils/logger');

jest.mock('../../../src/core/domain/models/ReportConfiguration');
jest.mock('../../../src/core/utils/logger');

describe('ReportConfigurationRepository', () => {
  let repository;

  beforeEach(() => {
    repository = new ReportConfigurationRepository();
    jest.clearAllMocks();
  });

  describe('getActiveConfiguration', () => {
    it('debe obtener la configuración activa', async () => {
      const mockConfig = { _id: '123', isActive: true, reportesAutomaticos: true };

      ReportConfiguration.findOne.mockResolvedValue(mockConfig);

      const result = await repository.getActiveConfiguration();

      expect(result).toEqual(mockConfig);
      expect(ReportConfiguration.findOne).toHaveBeenCalledWith({ isActive: true });
    });

    it('debe manejar errores', async () => {
      ReportConfiguration.findOne.mockRejectedValue(new Error('DB error'));

      await expect(repository.getActiveConfiguration()).rejects.toThrow('DB error');
    });
  });

  describe('getById', () => {
    it('debe obtener configuración por ID', async () => {
      const mockConfig = { _id: '123', reportesAutomaticos: true };

      ReportConfiguration.findById.mockResolvedValue(mockConfig);

      const result = await repository.getById('123');

      expect(result).toEqual(mockConfig);
    });
  });

  describe('create', () => {
    it('debe crear nueva configuración y desactivar anteriores', async () => {
      const configData = { reportesAutomaticos: true, frecuenciaReportes: 'daily' };
      const userId = 'user123';

      ReportConfiguration.updateMany.mockResolvedValue({ modifiedCount: 2 });

      const mockConfig = {
        ...configData,
        isActive: true,
        createdBy: userId,
        updatedBy: userId,
        save: jest.fn().mockResolvedValue(true)
      };

      ReportConfiguration.mockImplementation(() => mockConfig);

      const result = await repository.create(configData, userId);

      expect(ReportConfiguration.updateMany).toHaveBeenCalledWith({}, { isActive: false });
      expect(mockConfig.save).toHaveBeenCalled();
      expect(logger.info).toHaveBeenCalledWith(expect.stringContaining('creada'));
    });

    it('debe manejar errores al crear', async () => {
      ReportConfiguration.updateMany.mockRejectedValue(new Error('Update error'));

      await expect(repository.create({}, 'user123')).rejects.toThrow('Update error');
    });
  });

  describe('update', () => {
    it('debe actualizar configuración existente', async () => {
      const configData = { reportesAutomaticos: false };
      const userId = 'user123';

      const mockConfig = {
        _id: '123',
        reportesAutomaticos: true,
        save: jest.fn().mockResolvedValue(true)
      };

      ReportConfiguration.findById.mockResolvedValue(mockConfig);

      const result = await repository.update('123', configData, userId);

      expect(mockConfig.reportesAutomaticos).toBe(false);
      expect(mockConfig.updatedBy).toBe(userId);
      expect(mockConfig.save).toHaveBeenCalled();
    });

    it('debe lanzar error si configuración no existe', async () => {
      ReportConfiguration.findById.mockResolvedValue(null);

      await expect(repository.update('999', {}, 'user123'))
        .rejects.toThrow('Configuración no encontrada');
    });
  });

  describe('updateOrCreateActive', () => {
    it('debe actualizar si existe configuración activa', async () => {
      const mockConfig = { _id: '123', isActive: true };
      ReportConfiguration.findOne.mockResolvedValue(mockConfig);
      
      const mockUpdated = { ...mockConfig, reportesAutomaticos: true, save: jest.fn().mockResolvedValue(true) };
      ReportConfiguration.findById.mockResolvedValue(mockUpdated);

      const result = await repository.updateOrCreateActive({ reportesAutomaticos: true }, 'user123');

      expect(mockUpdated.save).toHaveBeenCalled();
    });

    it('debe crear si no existe configuración activa', async () => {
      ReportConfiguration.findOne.mockResolvedValue(null);
      ReportConfiguration.updateMany.mockResolvedValue({});

      const mockConfig = {
        reportesAutomaticos: true,
        isActive: true,
        save: jest.fn().mockResolvedValue(true)
      };

      ReportConfiguration.mockImplementation(() => mockConfig);

      await repository.updateOrCreateActive({ reportesAutomaticos: true }, 'user123');

      expect(mockConfig.save).toHaveBeenCalled();
    });
  });

  describe('getAll', () => {
    it('debe obtener todas las configuraciones paginadas', async () => {
      const mockConfigs = [
        { _id: '1', reportesAutomaticos: true },
        { _id: '2', reportesAutomaticos: false }
      ];

      const mockQuery = {
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(mockConfigs)
      };

      ReportConfiguration.find.mockReturnValue(mockQuery);
      ReportConfiguration.countDocuments.mockResolvedValue(2);

      const result = await repository.getAll({ page: 1, limit: 10 });

      expect(result).toEqual({
        configurations: mockConfigs,
        total: 2,
        page: 1,
        totalPages: 1
      });
    });
  });

  describe('exists', () => {
    it('debe retornar true si existen configuraciones', async () => {
      ReportConfiguration.countDocuments.mockResolvedValue(3);

      const result = await repository.exists();

      expect(result).toBe(true);
    });

    it('debe retornar false si no existen configuraciones', async () => {
      ReportConfiguration.countDocuments.mockResolvedValue(0);

      const result = await repository.exists();

      expect(result).toBe(false);
    });
  });

  describe('delete', () => {
    it('debe eliminar configuración inactiva', async () => {
      const mockConfig = {
        _id: '123',
        isActive: false,
        remove: jest.fn().mockResolvedValue(true)
      };

      ReportConfiguration.findById.mockResolvedValue(mockConfig);

      const result = await repository.delete('123');

      expect(mockConfig.remove).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('debe lanzar error si intenta eliminar configuración activa', async () => {
      const mockConfig = { _id: '123', isActive: true };

      ReportConfiguration.findById.mockResolvedValue(mockConfig);

      await expect(repository.delete('123'))
        .rejects.toThrow('No se puede eliminar la configuración activa');
    });

    it('debe lanzar error si configuración no existe', async () => {
      ReportConfiguration.findById.mockResolvedValue(null);

      await expect(repository.delete('999'))
        .rejects.toThrow('Configuración no encontrada');
    });
  });

  describe('getDefaultConfiguration', () => {
    it('debe retornar configuración por defecto', () => {
      const result = repository.getDefaultConfiguration();

      expect(result).toHaveProperty('reportesAutomaticos');
      expect(result).toHaveProperty('frecuenciaReportes');
      expect(result).toHaveProperty('destinatarios');
      expect(result.reportesAutomaticos).toBe(true);
    });
  });

  describe('seedDefaultConfiguration', () => {
    it('debe crear configuración por defecto si no existe', async () => {
      ReportConfiguration.countDocuments.mockResolvedValue(0);
      ReportConfiguration.updateMany.mockResolvedValue({});

      const mockConfig = {
        reportesAutomaticos: true,
        save: jest.fn().mockResolvedValue(true)
      };

      ReportConfiguration.mockImplementation(() => mockConfig);

      const result = await repository.seedDefaultConfiguration();

      expect(mockConfig.save).toHaveBeenCalled();
      expect(logger.info).toHaveBeenCalledWith(expect.stringContaining('por defecto creada'));
    });

    it('debe saltar si ya existe configuración', async () => {
      ReportConfiguration.countDocuments.mockResolvedValue(1);

      const result = await repository.seedDefaultConfiguration();

      expect(result).toBeNull();
      expect(logger.info).toHaveBeenCalledWith(expect.stringContaining('Ya existe'));
    });
  });
});

