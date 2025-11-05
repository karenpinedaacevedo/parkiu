const AlertConfigurationRepository = require('../../../src/infrastructure/repositories/alertConfigurationRepository');
const AlertConfiguration = require('../../../src/infrastructure/database/models/AlertConfiguration');

jest.mock('../../../src/infrastructure/database/models/AlertConfiguration');

describe('AlertConfigurationRepository', () => {
  let repository;

  beforeEach(() => {
    repository = new AlertConfigurationRepository();
    jest.clearAllMocks();
  });

  describe('getConfiguration', () => {
    it('should return existing configuration', async () => {
      const mockConfig = {
        _id: '1',
        monitoringEnabled: true,
        intervalMinutes: 5,
        occupancy: {
          enabled: true,
          highThreshold: 90,
          normalThreshold: 80
        },
        devices: {
          enabled: true,
          offlineMinutes: 5
        },
        reservations: {
          enabled: true,
          alertOnExpired: true
        }
      };

      AlertConfiguration.findOne.mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockConfig)
      });

      const result = await repository.getConfiguration();

      expect(AlertConfiguration.findOne).toHaveBeenCalledWith();
      expect(result).toEqual(mockConfig);
    });

    it('should create default configuration if none exists', async () => {
      AlertConfiguration.findOne.mockReturnValue({
        lean: jest.fn().mockResolvedValue(null)
      });

      const mockSave = jest.fn().mockResolvedValue({
        toObject: jest.fn().mockReturnValue({
          monitoringEnabled: true,
          intervalMinutes: 5,
          occupancy: {
            enabled: true,
            highThreshold: 90,
            normalThreshold: 80
          }
        })
      });

      AlertConfiguration.mockImplementation(() => ({
        save: mockSave
      }));

      const result = await repository.getConfiguration();

      expect(AlertConfiguration).toHaveBeenCalledWith(
        expect.objectContaining({
          monitoringEnabled: true,
          intervalMinutes: 5,
          occupancy: expect.objectContaining({
            enabled: true,
            highThreshold: 90,
            normalThreshold: 80
          }),
          devices: expect.objectContaining({
            enabled: true,
            offlineMinutes: 5
          }),
          reservations: expect.objectContaining({
            enabled: true,
            alertOnExpired: true
          })
        })
      );
      expect(mockSave).toHaveBeenCalled();
      expect(result.monitoringEnabled).toBe(true);
    });

    it('should migrate legacy configuration - occupancy', async () => {
      const legacyConfig = {
        _id: '1',
        monitoringEnabled: true,
        occupancyThreshold: 85,
        normalOccupancyThreshold: 75,
        devices: {
          enabled: true
        },
        reservations: {
          enabled: true
        }
      };

      AlertConfiguration.findOne.mockReturnValue({
        lean: jest.fn().mockResolvedValue(legacyConfig)
      });

      const result = await repository.getConfiguration();

      expect(result.occupancy).toBeDefined();
      expect(result.occupancy.highThreshold).toBe(85);
      expect(result.occupancy.normalThreshold).toBe(75);
    });

    it('should migrate legacy configuration - devices', async () => {
      const legacyConfig = {
        _id: '1',
        monitoringEnabled: true,
        occupancy: {
          enabled: true,
          highThreshold: 90
        },
        reservations: {
          enabled: true
        }
      };

      AlertConfiguration.findOne.mockReturnValue({
        lean: jest.fn().mockResolvedValue(legacyConfig)
      });

      const result = await repository.getConfiguration();

      expect(result.devices).toBeDefined();
      expect(result.devices.enabled).toBe(true);
      expect(result.devices.offlineMinutes).toBe(5);
    });

    it('should migrate legacy configuration - reservations', async () => {
      const legacyConfig = {
        _id: '1',
        monitoringEnabled: true,
        occupancy: {
          enabled: true,
          highThreshold: 90
        },
        devices: {
          enabled: true
        }
      };

      AlertConfiguration.findOne.mockReturnValue({
        lean: jest.fn().mockResolvedValue(legacyConfig)
      });

      const result = await repository.getConfiguration();

      expect(result.reservations).toBeDefined();
      expect(result.reservations.enabled).toBe(true);
      expect(result.reservations.alertOnExpired).toBe(true);
    });

    it('should use default values for missing legacy fields', async () => {
      const legacyConfig = {
        _id: '1',
        monitoringEnabled: true
      };

      AlertConfiguration.findOne.mockReturnValue({
        lean: jest.fn().mockResolvedValue(legacyConfig)
      });

      const result = await repository.getConfiguration();

      expect(result.occupancy.highThreshold).toBe(90);
      expect(result.occupancy.normalThreshold).toBe(80);
    });
  });

  describe('updateConfiguration', () => {
    it('should update existing configuration', async () => {
      const existingConfig = {
        monitoringEnabled: true,
        intervalMinutes: 5,
        lastModifiedDate: new Date(),
        save: jest.fn().mockResolvedValue({
          monitoringEnabled: true,
          intervalMinutes: 10
        })
      };

      AlertConfiguration.findOne.mockResolvedValue(existingConfig);

      const updates = { intervalMinutes: 10 };
      const result = await repository.updateConfiguration(updates);

      expect(AlertConfiguration.findOne).toHaveBeenCalledWith();
      expect(existingConfig.save).toHaveBeenCalled();
      expect(result.intervalMinutes).toBe(10);
    });

    it('should create new configuration if none exists', async () => {
      AlertConfiguration.findOne.mockResolvedValue(null);

      const mockSave = jest.fn().mockResolvedValue({
        monitoringEnabled: false,
        intervalMinutes: 10
      });

      AlertConfiguration.mockImplementation((data) => ({
        ...data,
        lastModifiedDate: new Date(),
        save: mockSave
      }));

      const updates = { monitoringEnabled: false, intervalMinutes: 10 };
      const result = await repository.updateConfiguration(updates);

      expect(AlertConfiguration).toHaveBeenCalledWith(updates);
      expect(mockSave).toHaveBeenCalled();
      expect(result.monitoringEnabled).toBe(false);
    });

    it('should update lastModifiedDate', async () => {
      const existingConfig = {
        monitoringEnabled: true,
        lastModifiedDate: new Date('2025-01-01'),
        save: jest.fn().mockResolvedValue({
          monitoringEnabled: true,
          lastModifiedDate: expect.any(Date)
        })
      };

      AlertConfiguration.findOne.mockResolvedValue(existingConfig);

      await repository.updateConfiguration({ monitoringEnabled: true });

      expect(existingConfig.lastModifiedDate).toBeInstanceOf(Date);
      expect(existingConfig.lastModifiedDate.getTime()).toBeGreaterThan(
        new Date('2025-01-01').getTime()
      );
    });
  });

  describe('resetConfiguration', () => {
    it('should reset configuration to defaults', async () => {
      const existingConfig = {
        monitoringEnabled: false,
        intervalMinutes: 20,
        save: jest.fn().mockResolvedValue({
          monitoringEnabled: true,
          intervalMinutes: 5
        })
      };

      AlertConfiguration.findOne.mockResolvedValue(existingConfig);

      const result = await repository.resetConfiguration();

      expect(existingConfig.save).toHaveBeenCalled();
      expect(result.monitoringEnabled).toBe(true);
      expect(result.intervalMinutes).toBe(5);
    });

    it('should include all default sections', async () => {
      const existingConfig = {
        save: jest.fn().mockImplementation(function() {
          return Promise.resolve(this);
        })
      };

      AlertConfiguration.findOne.mockResolvedValue(existingConfig);

      await repository.resetConfiguration();

      expect(existingConfig.occupancy).toBeDefined();
      expect(existingConfig.occupancy.highThreshold).toBe(90);
      expect(existingConfig.devices).toBeDefined();
      expect(existingConfig.devices.offlineMinutes).toBe(5);
      expect(existingConfig.reservations).toBeDefined();
      expect(existingConfig.reservations.alertOnExpired).toBe(true);
    });

    it('should include legacy fields for backward compatibility', async () => {
      const existingConfig = {
        save: jest.fn().mockImplementation(function() {
          return Promise.resolve(this);
        })
      };

      AlertConfiguration.findOne.mockResolvedValue(existingConfig);

      await repository.resetConfiguration();

      expect(existingConfig.occupancyThreshold).toBe(90);
      expect(existingConfig.normalOccupancyThreshold).toBe(80);
      expect(existingConfig.lastModifiedBy).toBe('system');
    });

    it('should create new config if none exists when resetting', async () => {
      AlertConfiguration.findOne.mockResolvedValue(null);

      const mockSave = jest.fn().mockResolvedValue({
        monitoringEnabled: true,
        intervalMinutes: 5
      });

      AlertConfiguration.mockImplementation((data) => ({
        ...data,
        lastModifiedDate: new Date(),
        save: mockSave
      }));

      const result = await repository.resetConfiguration();

      expect(AlertConfiguration).toHaveBeenCalled();
      expect(mockSave).toHaveBeenCalled();
      expect(result.monitoringEnabled).toBe(true);
    });
  });
});

