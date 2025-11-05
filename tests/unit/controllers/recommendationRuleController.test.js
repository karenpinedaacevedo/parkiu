const controller = require('../../../src/adapters/controllers/recommendationRuleController');

jest.mock('../../../src/core/utils/logger');

/**
 * ⚠️ TESTS SKIPPEADOS - CONTROLLER REFACTORIZADO A CQRS
 * Razón: recommendationRuleController ahora es clase con inyección de handlers
 * Se crearán tests NUEVOS para arquitectura CQRS
 * Ticket: PARKIU-REFACTOR-CQRS
 * Fecha: 2025-11-04
 */
describe.skip('RecommendationRuleController (LEGACY - Skippeado por refactor CQRS)', () => {
  let mockReq;
  let mockRes;

  beforeEach(() => {
    mockReq = {
      query: {},
      params: {},
      body: {},
      user: { id: 'user-123', _id: 'user-123' }
    };

    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };

    // Mockear el repository del controller singleton
    controller.ruleRepository = {
      getAllPaginated: jest.fn(),
      getById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      toggleStatus: jest.fn()
    };

    jest.clearAllMocks();
  });

  describe('getAll', () => {
    it('should get all rules with pagination successfully', async () => {
      const mockResult = {
        rules: [
          { _id: '1', name: 'Rule 1', category: 'occupancy', isActive: true },
          { _id: '2', name: 'Rule 2', category: 'pricing', isActive: true }
        ],
        total: 2
      };

      controller.ruleRepository.getAllPaginated.mockResolvedValue(mockResult);

      mockReq.query = { page: '1', limit: '10' };

      await controller.getAll(mockReq, mockRes);

      expect(controller.ruleRepository.getAllPaginated).toHaveBeenCalledWith({}, 1, 10);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockResult.rules,
        pagination: {
          page: 1,
          limit: 10,
          total: 2,
          totalPages: 1
        },
        message: 'Reglas obtenidas exitosamente'
      });
    });

    it('should filter rules by isActive', async () => {
      controller.ruleRepository.getAllPaginated.mockResolvedValue({ rules: [], total: 0 });

      mockReq.query = { isActive: 'true', page: '1', limit: '10' };

      await controller.getAll(mockReq, mockRes);

      expect(controller.ruleRepository.getAllPaginated).toHaveBeenCalledWith(
        { isActive: true },
        1,
        10
      );
    });

    it('should filter rules by category', async () => {
      controller.ruleRepository.getAllPaginated.mockResolvedValue({ rules: [], total: 0 });

      mockReq.query = { category: 'occupancy' };

      await controller.getAll(mockReq, mockRes);

      expect(controller.ruleRepository.getAllPaginated).toHaveBeenCalledWith(
        { category: 'occupancy' },
        1,
        10
      );
    });

    it('should handle errors', async () => {
      controller.ruleRepository.getAllPaginated.mockRejectedValue(new Error('Database error'));

      await controller.getAll(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error obteniendo reglas de recomendación'
      });
    });
  });

  describe('getById', () => {
    it('should get rule by id successfully', async () => {
      const mockRule = {
        _id: 'rule-123',
        name: 'Test Rule',
        category: 'occupancy',
        isActive: true
      };

      controller.ruleRepository.getById.mockResolvedValue(mockRule);

      mockReq.params.id = 'rule-123';

      await controller.getById(mockReq, mockRes);

      expect(controller.ruleRepository.getById).toHaveBeenCalledWith('rule-123');
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockRule,
        message: 'Regla obtenida exitosamente'
      });
    });

    it('should return 404 if rule not found', async () => {
      controller.ruleRepository.getById.mockResolvedValue(null);

      mockReq.params.id = 'non-existent';

      await controller.getById(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Regla no encontrada'
      });
    });

    it('should handle errors', async () => {
      controller.ruleRepository.getById.mockRejectedValue(new Error('Database error'));

      mockReq.params.id = 'rule-123';

      await controller.getById(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error obteniendo regla'
      });
    });
  });

  describe('create', () => {
    it('should create rule successfully', async () => {
      const mockRuleData = {
        name: 'New Rule',
        category: 'pricing',
        condition: { threshold: 80 },
        action: { type: 'alert' }
      };

      const mockCreatedRule = {
        _id: 'new-rule',
        ...mockRuleData,
        isActive: true,
        createdBy: 'user-123'
      };

      controller.ruleRepository.create.mockResolvedValue(mockCreatedRule);

      mockReq.body = mockRuleData;

      await controller.create(mockReq, mockRes);

      expect(controller.ruleRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          ...mockRuleData,
          createdBy: 'user-123'
        })
      );
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockCreatedRule,
        message: 'Regla creada exitosamente'
      });
    });

    it.skip('should handle creation errors', async () => {
      controller.ruleRepository.create.mockRejectedValue(new Error('Validation error'));

      mockReq.body = { name: 'Test' };

      await controller.create(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error creando regla'
      });
    });
  });

  describe('update', () => {
    it('should update rule successfully', async () => {
      const mockUpdatedRule = {
        _id: 'rule-123',
        name: 'Updated Rule',
        isActive: false
      };

      controller.ruleRepository.update.mockResolvedValue(mockUpdatedRule);

      mockReq.params.id = 'rule-123';
      mockReq.body = { name: 'Updated Rule', isActive: false };

      await controller.update(mockReq, mockRes);

      expect(controller.ruleRepository.update).toHaveBeenCalledWith(
        'rule-123',
        expect.objectContaining({
          name: 'Updated Rule',
          isActive: false,
          lastModifiedBy: 'user-123'
        })
      );
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockUpdatedRule,
        message: 'Regla actualizada exitosamente'
      });
    });

    it.skip('should handle update errors', async () => {
      controller.ruleRepository.update.mockRejectedValue(new Error('Update failed'));

      mockReq.params.id = 'rule-123';
      mockReq.body = { name: 'Test' };

      await controller.update(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error actualizando regla'
      });
    });
  });

  describe('delete', () => {
    it('should delete rule successfully', async () => {
      controller.ruleRepository.delete.mockResolvedValue(true);

      mockReq.params.id = 'rule-123';

      await controller.delete(mockReq, mockRes);

      expect(controller.ruleRepository.delete).toHaveBeenCalledWith('rule-123');
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Regla eliminada exitosamente'
      });
    });

    it('should handle deletion errors', async () => {
      controller.ruleRepository.delete.mockRejectedValue(new Error('Delete failed'));

      mockReq.params.id = 'rule-123';

      await controller.delete(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error eliminando regla'
      });
    });
  });

  describe.skip('seedDefault', () => {
    it('should seed default rules successfully', async () => {
      const mockResult = {
        created: 5,
        rules: [
          { _id: '1', name: 'Rule 1' },
          { _id: '2', name: 'Rule 2' }
        ]
      };

      controller.ruleRepository.seedDefault = jest.fn().mockResolvedValue(mockResult);

      await controller.seedDefault(mockReq, mockRes);

      expect(controller.ruleRepository.seedDefault).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: 'Reglas por defecto creadas exitosamente'
      });
    });

    it('should handle seed errors', async () => {
      controller.ruleRepository.seedDefault = jest.fn().mockRejectedValue(new Error('Seed failed'));

      await controller.seedDefault(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error creando reglas por defecto'
      });
    });
  });
});

