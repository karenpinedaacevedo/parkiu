const RecommendationRepository = require('../../../src/infrastructure/repositories/recommendationRepository');
const Recommendation = require('../../../src/infrastructure/database/models/Recommendation');

jest.mock('../../../src/infrastructure/database/models/Recommendation');

describe('RecommendationRepository', () => {
  let repository;

  beforeEach(() => {
    repository = new RecommendationRepository();
    jest.clearAllMocks();
  });

  describe('getRecommendations', () => {
    it('should get active non-expired recommendations', async () => {
      const mockRecommendations = [
        { _id: '1', title: 'Rec 1', priority: 5, isActive: true },
        { _id: '2', title: 'Rec 2', priority: 3, isActive: true }
      ];

      Recommendation.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockRecommendations)
      });

      const result = await repository.getRecommendations();

      expect(Recommendation.find).toHaveBeenCalledWith({
        isActive: true,
        expiresAt: { $gt: expect.any(Date) }
      });
      expect(result).toEqual(mockRecommendations);
    });

    it('should sort by priority desc and createdDate desc', async () => {
      const mockSort = jest.fn().mockReturnThis();
      
      Recommendation.find.mockReturnValue({
        sort: mockSort,
        lean: jest.fn().mockResolvedValue([])
      });

      await repository.getRecommendations();

      expect(mockSort).toHaveBeenCalledWith({ priority: -1, createdDate: -1 });
    });

    it('should handle errors', async () => {
      Recommendation.find.mockImplementation(() => {
        throw new Error('Database error');
      });

      await expect(repository.getRecommendations())
        .rejects
        .toThrow('Error obteniendo recomendaciones: Database error');
    });
  });

  describe('create', () => {
    it('should create new recommendation', async () => {
      const recommendationData = {
        title: 'Nueva Recomendación',
        description: 'Descripción',
        priority: 5
      };

      const mockSave = jest.fn().mockResolvedValue({
        ...recommendationData,
        _id: '1',
        toObject: jest.fn().mockReturnValue({ ...recommendationData, _id: '1' })
      });

      Recommendation.mockImplementation(() => ({
        ...recommendationData,
        save: mockSave
      }));

      const result = await repository.create(recommendationData);

      expect(Recommendation).toHaveBeenCalledWith(recommendationData);
      expect(mockSave).toHaveBeenCalled();
      expect(result._id).toBe('1');
    });

    it('should handle errors', async () => {
      const mockSave = jest.fn().mockRejectedValue(new Error('Validation error'));
      
      Recommendation.mockImplementation(() => ({
        save: mockSave
      }));

      await expect(repository.create({}))
        .rejects
        .toThrow('Error creando recomendación: Validation error');
    });
  });

  describe('getById', () => {
    it('should get recommendation by id', async () => {
      const mockRecommendation = {
        _id: '507f1f77bcf86cd799439011',
        title: 'Test Recommendation'
      };

      Recommendation.findById.mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockRecommendation)
      });

      const result = await repository.getById('507f1f77bcf86cd799439011');

      expect(Recommendation.findById).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
      expect(result).toEqual(mockRecommendation);
    });

    it('should return null if not found', async () => {
      Recommendation.findById.mockReturnValue({
        lean: jest.fn().mockResolvedValue(null)
      });

      const result = await repository.getById('nonexistent');

      expect(result).toBeNull();
    });

    it('should handle errors', async () => {
      Recommendation.findById.mockImplementation(() => {
        throw new Error('Invalid ID');
      });

      await expect(repository.getById('invalid'))
        .rejects
        .toThrow('Error obteniendo recomendación por ID: Invalid ID');
    });
  });

  describe('update', () => {
    it('should update recommendation', async () => {
      const updateData = { title: 'Updated Title' };
      const mockUpdated = {
        _id: '1',
        title: 'Updated Title',
        lastModifiedDate: expect.any(Date)
      };

      Recommendation.findByIdAndUpdate.mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockUpdated)
      });

      const result = await repository.update('1', updateData);

      expect(Recommendation.findByIdAndUpdate).toHaveBeenCalledWith(
        '1',
        { ...updateData, lastModifiedDate: expect.any(Date) },
        { new: true, runValidators: true }
      );
      expect(result).toEqual(mockUpdated);
    });

    it('should throw error if not found', async () => {
      Recommendation.findByIdAndUpdate.mockReturnValue({
        lean: jest.fn().mockResolvedValue(null)
      });

      await expect(repository.update('nonexistent', {}))
        .rejects
        .toThrow('Error actualizando recomendación: Recomendación no encontrada');
    });

    it('should update lastModifiedDate', async () => {
      Recommendation.findByIdAndUpdate.mockReturnValue({
        lean: jest.fn().mockResolvedValue({ _id: '1' })
      });

      await repository.update('1', { title: 'Test' });

      const callArgs = Recommendation.findByIdAndUpdate.mock.calls[0][1];
      expect(callArgs.lastModifiedDate).toBeInstanceOf(Date);
    });

    it('should handle errors', async () => {
      Recommendation.findByIdAndUpdate.mockImplementation(() => {
        throw new Error('Update failed');
      });

      await expect(repository.update('1', {}))
        .rejects
        .toThrow('Error actualizando recomendación: Update failed');
    });
  });

  describe('delete', () => {
    it('should delete recommendation', async () => {
      const mockDeleted = {
        _id: '1',
        title: 'Deleted Recommendation'
      };

      Recommendation.findByIdAndDelete.mockResolvedValue(mockDeleted);

      const result = await repository.delete('1');

      expect(Recommendation.findByIdAndDelete).toHaveBeenCalledWith('1');
      expect(result).toBe(true);
    });

    it('should throw error if not found', async () => {
      Recommendation.findByIdAndDelete.mockResolvedValue(null);

      await expect(repository.delete('nonexistent'))
        .rejects
        .toThrow('Error eliminando recomendación: Recomendación no encontrada');
    });

    it('should handle errors', async () => {
      Recommendation.findByIdAndDelete.mockRejectedValue(new Error('Delete failed'));

      await expect(repository.delete('1'))
        .rejects
        .toThrow('Error eliminando recomendación: Delete failed');
    });
  });

  describe('getByPriority', () => {
    it('should get recommendations by priority', async () => {
      const mockRecommendations = [
        { _id: '1', priority: 5, isActive: true },
        { _id: '2', priority: 5, isActive: true }
      ];

      Recommendation.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockRecommendations)
      });

      const result = await repository.getByPriority(5);

      expect(Recommendation.find).toHaveBeenCalledWith({
        priority: 5,
        isActive: true,
        expiresAt: { $gt: expect.any(Date) }
      });
      expect(result).toEqual(mockRecommendations);
    });

    it('should sort by createdDate desc', async () => {
      const mockSort = jest.fn().mockReturnThis();
      
      Recommendation.find.mockReturnValue({
        sort: mockSort,
        lean: jest.fn().mockResolvedValue([])
      });

      await repository.getByPriority(5);

      expect(mockSort).toHaveBeenCalledWith({ createdDate: -1 });
    });

    it('should handle errors', async () => {
      Recommendation.find.mockImplementation(() => {
        throw new Error('Database error');
      });

      await expect(repository.getByPriority(5))
        .rejects
        .toThrow('Error obteniendo recomendaciones por prioridad: Database error');
    });
  });

  describe('getByType', () => {
    it('should get recommendations by type', async () => {
      const mockRecommendations = [
        { _id: '1', type: 'OPTIMIZATION', isActive: true },
        { _id: '2', type: 'OPTIMIZATION', isActive: true }
      ];

      Recommendation.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockRecommendations)
      });

      const result = await repository.getByType('OPTIMIZATION');

      expect(Recommendation.find).toHaveBeenCalledWith({
        type: 'OPTIMIZATION',
        isActive: true,
        expiresAt: { $gt: expect.any(Date) }
      });
      expect(result).toEqual(mockRecommendations);
    });

    it('should sort by priority desc and createdDate desc', async () => {
      const mockSort = jest.fn().mockReturnThis();
      
      Recommendation.find.mockReturnValue({
        sort: mockSort,
        lean: jest.fn().mockResolvedValue([])
      });

      await repository.getByType('ALERT');

      expect(mockSort).toHaveBeenCalledWith({ priority: -1, createdDate: -1 });
    });

    it('should handle errors', async () => {
      Recommendation.find.mockImplementation(() => {
        throw new Error('Database error');
      });

      await expect(repository.getByType('ALERT'))
        .rejects
        .toThrow('Error obteniendo recomendaciones por tipo: Database error');
    });
  });

  describe('deactivateExpired', () => {
    it('should deactivate expired recommendations', async () => {
      Recommendation.updateMany.mockResolvedValue({ modifiedCount: 5 });

      const result = await repository.deactivateExpired();

      expect(Recommendation.updateMany).toHaveBeenCalledWith(
        {
          isActive: true,
          expiresAt: { $lte: expect.any(Date) }
        },
        { isActive: false }
      );
      expect(result).toBe(5);
    });

    it('should return 0 if no expired recommendations', async () => {
      Recommendation.updateMany.mockResolvedValue({ modifiedCount: 0 });

      const result = await repository.deactivateExpired();

      expect(result).toBe(0);
    });

    it('should handle errors', async () => {
      Recommendation.updateMany.mockRejectedValue(new Error('Update failed'));

      await expect(repository.deactivateExpired())
        .rejects
        .toThrow('Error desactivando recomendaciones expiradas: Update failed');
    });
  });

  describe('count', () => {
    it('should count active non-expired recommendations', async () => {
      Recommendation.countDocuments.mockResolvedValue(15);

      const result = await repository.count();

      expect(Recommendation.countDocuments).toHaveBeenCalledWith({
        isActive: true,
        expiresAt: { $gt: expect.any(Date) }
      });
      expect(result).toBe(15);
    });

    it('should return 0 if no recommendations', async () => {
      Recommendation.countDocuments.mockResolvedValue(0);

      const result = await repository.count();

      expect(result).toBe(0);
    });

    it('should handle errors', async () => {
      Recommendation.countDocuments.mockRejectedValue(new Error('Database error'));

      await expect(repository.count())
        .rejects
        .toThrow('Error contando recomendaciones: Database error');
    });
  });

  describe('getAll', () => {
    it('should get all recommendations including inactive', async () => {
      const mockRecommendations = [
        { _id: '1', isActive: true },
        { _id: '2', isActive: false }
      ];

      Recommendation.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockRecommendations)
      });

      const result = await repository.getAll();

      expect(Recommendation.find).toHaveBeenCalledWith();
      expect(result).toEqual(mockRecommendations);
    });

    it('should sort by priority desc and createdDate desc', async () => {
      const mockSort = jest.fn().mockReturnThis();
      
      Recommendation.find.mockReturnValue({
        sort: mockSort,
        lean: jest.fn().mockResolvedValue([])
      });

      await repository.getAll();

      expect(mockSort).toHaveBeenCalledWith({ priority: -1, createdDate: -1 });
    });

    it('should handle errors', async () => {
      Recommendation.find.mockImplementation(() => {
        throw new Error('Database error');
      });

      await expect(repository.getAll())
        .rejects
        .toThrow('Error obteniendo todas las recomendaciones: Database error');
    });
  });
});
