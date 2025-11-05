const DeviceRepository = require('../../../src/infrastructure/repositories/deviceRepository');
const Device = require('../../../src/infrastructure/database/models/Device');

jest.mock('../../../src/infrastructure/database/models/Device');

describe('DeviceRepository', () => {
  let repository;

  beforeEach(() => {
    repository = new DeviceRepository();
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a device', async () => {
      const deviceData = {
        deviceId: 'ESP32-001',
        name: 'Entrance Sensor',
        type: 'ESP32'
      };

      const mockSave = jest.fn().mockResolvedValue();
      Device.mockImplementation(() => ({
        ...deviceData,
        save: mockSave
      }));

      await repository.create(deviceData);

      expect(Device).toHaveBeenCalledWith(deviceData);
      expect(mockSave).toHaveBeenCalled();
    });

    it('should throw error on duplicate device', async () => {
      const deviceData = { deviceId: 'ESP32-001' };

      const error = new Error('Duplicate');
      error.code = 11000;
      
      const mockSave = jest.fn().mockRejectedValue(error);
      Device.mockImplementation(() => ({
        save: mockSave
      }));

      await expect(repository.create(deviceData))
        .rejects
        .toThrow('Device with ID ESP32-001 already exists');
    });
  });

  describe('findByDeviceId', () => {
    it('should find device by deviceId', async () => {
      const mockDevice = { deviceId: 'ESP32-001', name: 'Sensor' };

      Device.findOne.mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockDevice)
      });

      const result = await repository.findByDeviceId('ESP32-001');

      expect(Device.findOne).toHaveBeenCalledWith({ deviceId: 'ESP32-001' });
      expect(result).toEqual(mockDevice);
    });

    it('should throw error if not found', async () => {
      Device.findOne.mockReturnValue({
        populate: jest.fn().mockResolvedValue(null)
      });

      await expect(repository.findByDeviceId('NONEXISTENT'))
        .rejects
        .toThrow('Device NONEXISTENT not found');
    });
  });

  describe('findById', () => {
    it('should find device by id', async () => {
      const mockDevice = { _id: '507f1f77bcf86cd799439011', name: 'Sensor' };

      Device.findById.mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockDevice)
      });

      const result = await repository.findById('507f1f77bcf86cd799439011');

      expect(result).toEqual(mockDevice);
    });

    it('should throw error if not found', async () => {
      Device.findById.mockReturnValue({
        populate: jest.fn().mockResolvedValue(null)
      });

      await expect(repository.findById('invalid'))
        .rejects
        .toThrow('Device with ID invalid not found');
    });
  });

  describe('findAll', () => {
    it('should find all devices', async () => {
      const mockDevices = [
        { deviceId: 'ESP32-001', isActive: true },
        { deviceId: 'ESP32-002', isActive: true }
      ];

      Device.find.mockReturnValue({
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockResolvedValue(mockDevices)
      });

      const result = await repository.findAll();

      expect(Device.find).toHaveBeenCalledWith({ isActive: true });
      expect(result).toEqual(mockDevices);
    });

    it('should apply filters', async () => {
      Device.find.mockReturnValue({
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockResolvedValue([])
      });

      await repository.findAll({ type: 'ESP32' });

      expect(Device.find).toHaveBeenCalledWith({ isActive: true, type: 'ESP32' });
    });
  });

  describe('getAll', () => {
    it('should be an alias for findAll', async () => {
      Device.find.mockReturnValue({
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockResolvedValue([])
      });

      await repository.getAll();

      expect(Device.find).toHaveBeenCalled();
    });
  });

  describe('findByType', () => {
    it('should find devices by type', async () => {
      const mockDevices = [{ deviceId: 'ESP32-001', type: 'ESP32' }];

      Device.find.mockReturnValue({
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockResolvedValue(mockDevices)
      });

      const result = await repository.findByType('ESP32');

      expect(Device.find).toHaveBeenCalledWith({ type: 'ESP32', isActive: true });
      expect(result).toEqual(mockDevices);
    });
  });

  describe('update', () => {
    it('should update device', async () => {
      const updateData = { name: 'Updated Sensor' };
      const mockDevice = {
        deviceId: 'ESP32-001',
        name: 'Old Sensor',
        save: jest.fn().mockResolvedValue({
          deviceId: 'ESP32-001',
          name: 'Updated Sensor'
        })
      };

      Device.findOne.mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockDevice)
      });

      const result = await repository.update('ESP32-001', updateData);

      expect(Device.findOne).toHaveBeenCalledWith({ deviceId: 'ESP32-001' });
      expect(mockDevice.save).toHaveBeenCalled();
      expect(result.name).toBe('Updated Sensor');
    });

    it('should throw error if not found', async () => {
      Device.findOne.mockReturnValue({
        populate: jest.fn().mockResolvedValue(null)
      });

      await expect(repository.update('NONEXISTENT', {}))
        .rejects
        .toThrow('Device NONEXISTENT not found');
    });
  });

  describe('delete', () => {
    it('should delete device', async () => {
      const mockDevice = {
        deviceId: 'ESP32-001',
        deleteOne: jest.fn().mockResolvedValue({ ok: 1 })
      };

      Device.findOne.mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockDevice)
      });

      const result = await repository.delete('ESP32-001');

      expect(Device.findOne).toHaveBeenCalledWith({ deviceId: 'ESP32-001' });
      expect(mockDevice.deleteOne).toHaveBeenCalled();
      expect(result).toEqual({ success: true, message: 'Device deleted successfully' });
    });

    it('should throw error if not found', async () => {
      Device.findOne.mockReturnValue({
        populate: jest.fn().mockResolvedValue(null)
      });

      await expect(repository.delete('NONEXISTENT'))
        .rejects
        .toThrow('Device NONEXISTENT not found');
    });
  });

  describe('updateStatus', () => {
    it('should update device status', async () => {
      const mockDevice = {
        deviceId: 'ESP32-001',
        status: 'offline',
        save: jest.fn().mockResolvedValue({
          deviceId: 'ESP32-001',
          status: 'online'
        })
      };

      Device.findOne.mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockDevice)
      });

      const result = await repository.updateStatus('ESP32-001', 'online');

      expect(Device.findOne).toHaveBeenCalledWith({ deviceId: 'ESP32-001' });
      expect(mockDevice.save).toHaveBeenCalled();
      expect(result.status).toBe('online');
    });

    it('should throw error if not found', async () => {
      Device.findOne.mockReturnValue({
        populate: jest.fn().mockResolvedValue(null)
      });

      await expect(repository.updateStatus('NONEXISTENT', 'online'))
        .rejects
        .toThrow('Device NONEXISTENT not found');
    });
  });

  // Tests for methods that don't exist yet - commented out for future implementation
  // describe('countByStatus', () => { ... });
  // describe('countByType', () => { ... });
  // describe('getOnlineDevices', () => { ... });
  // describe('getOfflineDevices', () => { ... });
  // describe('assignCell', () => { ... });
  // describe('unassignCell', () => { ... });
});

