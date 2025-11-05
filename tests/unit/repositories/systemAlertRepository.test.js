const SystemAlertRepository = require('../../../src/infrastructure/repositories/systemAlertRepository');
const SystemAlert = require('../../../src/infrastructure/database/models/SystemAlert');

jest.mock('../../../src/infrastructure/database/models/SystemAlert');

describe('SystemAlertRepository', () => {
  let repository;

  beforeEach(() => {
    repository = new SystemAlertRepository();
    jest.clearAllMocks();
  });

  describe('findById', () => {
    it('should find alert by id', async () => {
      const mockAlert = {
        _id: '507f1f77bcf86cd799439011',
        title: 'Test Alert',
        severity: 'high'
      };

      SystemAlert.findById.mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockAlert)
      });

      const result = await repository.findById('507f1f77bcf86cd799439011');

      expect(SystemAlert.findById).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
      expect(result).toEqual(mockAlert);
    });

    it('should return null if not found', async () => {
      SystemAlert.findById.mockReturnValue({
        lean: jest.fn().mockResolvedValue(null)
      });

      const result = await repository.findById('nonexistent');

      expect(result).toBeNull();
    });

    it('should handle errors', async () => {
      SystemAlert.findById.mockImplementation(() => {
        throw new Error('Invalid ID');
      });

      await expect(repository.findById('invalid'))
        .rejects
        .toThrow('Error buscando alerta: Invalid ID');
    });
  });

  describe('markAsResolved', () => {
    it('should mark alert as resolved', async () => {
      const mockResolved = {
        _id: '1',
        title: 'Test Alert',
        isActive: false,
        lastModifiedDate: expect.any(Date)
      };

      SystemAlert.findByIdAndUpdate.mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockResolved)
      });

      const result = await repository.markAsResolved('1');

      expect(SystemAlert.findByIdAndUpdate).toHaveBeenCalledWith(
        '1',
        {
          isActive: false,
          lastModifiedDate: expect.any(Date)
        },
        { new: true }
      );
      expect(result.isActive).toBe(false);
    });

    it('should throw error if not found', async () => {
      SystemAlert.findByIdAndUpdate.mockReturnValue({
        lean: jest.fn().mockResolvedValue(null)
      });

      await expect(repository.markAsResolved('nonexistent'))
        .rejects
        .toThrow('Error marcando alerta como resuelta: Alerta no encontrada');
    });

    it('should handle errors', async () => {
      SystemAlert.findByIdAndUpdate.mockImplementation(() => {
        throw new Error('Update failed');
      });

      await expect(repository.markAsResolved('1'))
        .rejects
        .toThrow('Error marcando alerta como resuelta: Update failed');
    });
  });

  describe('getActiveAlerts', () => {
    it('should get active alerts with default limit', async () => {
      const mockAlerts = [
        { _id: '1', title: 'Alert 1', isActive: true, priority: 5 },
        { _id: '2', title: 'Alert 2', isActive: true, priority: 3 }
      ];

      SystemAlert.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockAlerts)
      });

      const result = await repository.getActiveAlerts();

      expect(SystemAlert.find).toHaveBeenCalledWith({
        isActive: true,
        $or: [
          { expiresAt: null },
          { expiresAt: { $gt: expect.any(Date) } }
        ]
      });
      expect(result).toEqual(mockAlerts);
    });

    it('should accept custom limit', async () => {
      const mockLimit = jest.fn().mockReturnThis();
      
      SystemAlert.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        limit: mockLimit,
        lean: jest.fn().mockResolvedValue([])
      });

      await repository.getActiveAlerts(50);

      expect(mockLimit).toHaveBeenCalledWith(50);
    });

    it('should sort by priority desc and createdDate desc', async () => {
      const mockSort = jest.fn().mockReturnThis();
      
      SystemAlert.find.mockReturnValue({
        sort: mockSort,
        limit: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue([])
      });

      await repository.getActiveAlerts();

      expect(mockSort).toHaveBeenCalledWith({ priority: -1, createdDate: -1 });
    });

    it('should handle errors', async () => {
      SystemAlert.find.mockImplementation(() => {
        throw new Error('Database error');
      });

      await expect(repository.getActiveAlerts())
        .rejects
        .toThrow('Error obteniendo alertas activas: Database error');
    });
  });

  describe('countActive', () => {
    it('should count active alerts', async () => {
      SystemAlert.countDocuments.mockResolvedValue(15);

      const result = await repository.countActive();

      expect(SystemAlert.countDocuments).toHaveBeenCalledWith({
        isActive: true,
        $or: [
          { expiresAt: null },
          { expiresAt: { $gt: expect.any(Date) } }
        ]
      });
      expect(result).toBe(15);
    });

    it('should return 0 if no active alerts', async () => {
      SystemAlert.countDocuments.mockResolvedValue(0);

      const result = await repository.countActive();

      expect(result).toBe(0);
    });

    it('should handle errors', async () => {
      SystemAlert.countDocuments.mockRejectedValue(new Error('Database error'));

      await expect(repository.countActive())
        .rejects
        .toThrow('Error contando alertas activas: Database error');
    });
  });

  describe('create', () => {
    it('should create new alert', async () => {
      const alertData = {
        title: 'New Alert',
        description: 'Description',
        severity: 'high',
        priority: 5
      };

      const mockSave = jest.fn().mockResolvedValue();
      const mockToObject = jest.fn().mockReturnValue({
        ...alertData,
        _id: '1',
        createdDate: expect.any(Date),
        lastModifiedDate: expect.any(Date)
      });

      SystemAlert.mockImplementation((data) => ({
        ...data,
        save: mockSave,
        toObject: mockToObject
      }));

      const result = await repository.create(alertData);

      expect(SystemAlert).toHaveBeenCalledWith({
        ...alertData,
        createdDate: expect.any(Date),
        lastModifiedDate: expect.any(Date)
      });
      expect(mockSave).toHaveBeenCalled();
      expect(mockToObject).toHaveBeenCalled();
      expect(result._id).toBe('1');
    });

    it('should handle errors', async () => {
      const mockSave = jest.fn().mockRejectedValue(new Error('Validation error'));
      
      SystemAlert.mockImplementation(() => ({
        save: mockSave
      }));

      await expect(repository.create({}))
        .rejects
        .toThrow('Error creando alerta: Validation error');
    });
  });

  describe('getById', () => {
    it('should be an alias for findById', async () => {
      const mockAlert = {
        _id: '1',
        title: 'Test Alert'
      };

      SystemAlert.findById.mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockAlert)
      });

      const result = await repository.getById('1');

      expect(SystemAlert.findById).toHaveBeenCalledWith('1');
      expect(result).toEqual(mockAlert);
    });
  });

  describe('delete', () => {
    it('should delete alert by id', async () => {
      const mockDeleted = {
        _id: '1',
        title: 'Deleted Alert'
      };

      SystemAlert.findByIdAndDelete.mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockDeleted)
      });

      const result = await repository.delete('1');

      expect(SystemAlert.findByIdAndDelete).toHaveBeenCalledWith('1');
      expect(result).toEqual(mockDeleted);
    });

    it('should throw error if not found', async () => {
      SystemAlert.findByIdAndDelete.mockReturnValue({
        lean: jest.fn().mockResolvedValue(null)
      });

      await expect(repository.delete('nonexistent'))
        .rejects
        .toThrow('Error eliminando alerta: Alerta no encontrada');
    });

    it('should handle errors', async () => {
      SystemAlert.findByIdAndDelete.mockImplementation(() => {
        throw new Error('Delete failed');
      });

      await expect(repository.delete('1'))
        .rejects
        .toThrow('Error eliminando alerta: Delete failed');
    });
  });

  describe('update', () => {
    it('should update alert', async () => {
      const updateData = { title: 'Updated Title', severity: 'medium' };
      const mockUpdated = {
        ...updateData,
        _id: '1',
        lastModifiedDate: new Date(),
        toObject: jest.fn().mockReturnValue({
          ...updateData,
          _id: '1',
          lastModifiedDate: expect.any(Date)
        })
      };

      SystemAlert.findByIdAndUpdate.mockResolvedValue(mockUpdated);

      const result = await repository.update('1', updateData);

      expect(SystemAlert.findByIdAndUpdate).toHaveBeenCalledWith(
        '1',
        {
          ...updateData,
          lastModifiedDate: expect.any(Date)
        },
        { new: true }
      );
      expect(result.title).toBe('Updated Title');
    });

    it('should update lastModifiedDate', async () => {
      const mockUpdated = {
        _id: '1',
        toObject: jest.fn().mockReturnValue({ _id: '1' })
      };

      SystemAlert.findByIdAndUpdate.mockResolvedValue(mockUpdated);

      await repository.update('1', { title: 'Test' });

      const callArgs = SystemAlert.findByIdAndUpdate.mock.calls[0][1];
      expect(callArgs.lastModifiedDate).toBeInstanceOf(Date);
    });

    it('should throw error if not found', async () => {
      SystemAlert.findByIdAndUpdate.mockResolvedValue(null);

      await expect(repository.update('nonexistent', {}))
        .rejects
        .toThrow('Error actualizando alerta: Alerta no encontrada');
    });

    it('should handle errors', async () => {
      SystemAlert.findByIdAndUpdate.mockRejectedValue(new Error('Update failed'));

      await expect(repository.update('1', {}))
        .rejects
        .toThrow('Error actualizando alerta: Update failed');
    });
  });
});

