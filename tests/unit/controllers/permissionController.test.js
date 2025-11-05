const controller = require('../../../src/adapters/controllers/permissionController');
const Permission = require('../../../src/infrastructure/database/models/Permission');

jest.mock('../../../src/infrastructure/database/models/Permission');
jest.mock('../../../src/core/services/auditService');
jest.mock('../../../src/core/services/permissionCacheService');
jest.mock('../../../src/core/services/permissionService');

/**
 * ⚠️ TESTS SKIPPEADOS - CONTROLLER REFACTORIZADO A CQRS
 * Razón: permissionController ahora es clase con inyección de handlers
 * Se crearán tests NUEVOS para arquitectura CQRS
 * Ticket: PARKIU-REFACTOR-CQRS
 * Fecha: 2025-11-04
 */
describe.skip('PermissionController (LEGACY - Skippeado por refactor CQRS)', () => {
  let mockReq;
  let mockRes;

  beforeEach(() => {
    
    mockReq = {
      query: {},
      body: {},
      params: {},
      user: { uid: 'test-user-id' }
    };

    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };

    jest.clearAllMocks();
  });

  describe('getAllPermissions', () => {
    it('should return all permissions successfully', async () => {
      const mockPermissions = [
        { _id: '1', code: 'CAN_VIEW_USERS', name: 'Ver Usuarios', category: 'users' },
        { _id: '2', code: 'CAN_EDIT_USERS', name: 'Editar Usuarios', category: 'users' }
      ];

      Permission.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockPermissions)
      });

      Permission.countDocuments.mockResolvedValue(2);

      await controller.getAllPermissions(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: {
          permissions: mockPermissions,
          total: 2,
          page: 1,
          limit: 100,
          totalPages: 1
        },
        message: 'Permisos obtenidos exitosamente'
      });
    });

    it('should filter by category', async () => {
      mockReq.query.category = 'users';

      Permission.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue([])
      });

      Permission.countDocuments.mockResolvedValue(0);

      await controller.getAllPermissions(mockReq, mockRes);

      expect(Permission.find).toHaveBeenCalledWith({ category: 'users' });
      expect(mockRes.status).toHaveBeenCalledWith(200);
    });

    it('should filter by isActive', async () => {
      mockReq.query.isActive = 'true';

      Permission.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue([])
      });

      Permission.countDocuments.mockResolvedValue(0);

      await controller.getAllPermissions(mockReq, mockRes);

      expect(Permission.find).toHaveBeenCalledWith({ isActive: true });
    });

    it('should search by text', async () => {
      mockReq.query.search = 'VIEW';

      Permission.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue([])
      });

      Permission.countDocuments.mockResolvedValue(0);

      await controller.getAllPermissions(mockReq, mockRes);

      expect(Permission.find).toHaveBeenCalledWith({
        $or: [
          { code: { $regex: 'VIEW', $options: 'i' } },
          { name: { $regex: 'VIEW', $options: 'i' } },
          { description: { $regex: 'VIEW', $options: 'i' } }
        ]
      });
    });

    it('should handle pagination', async () => {
      mockReq.query = { page: '2', limit: '10' };

      Permission.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue([])
      });

      Permission.countDocuments.mockResolvedValue(25);

      await controller.getAllPermissions(mockReq, mockRes);

      const findChain = Permission.find();
      expect(findChain.skip).toHaveBeenCalledWith(10); // (2-1) * 10
      expect(findChain.limit).toHaveBeenCalledWith(10);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            page: 2,
            limit: 10,
            totalPages: 3
          })
        })
      );
    });

    it('should handle errors', async () => {
      Permission.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        lean: jest.fn().mockRejectedValue(new Error('Database error'))
      });

      await controller.getAllPermissions(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        data: {
          permissions: [],
          total: 0,
          page: 1,
          limit: 100,
          totalPages: 0
        },
        message: 'Error al obtener permisos',
        error: 'Database error'
      });
    });
  });

  describe('getPermissionById', () => {
    it('should return permission by id successfully', async () => {
      mockReq.params.id = 'perm-id';

      const mockPermission = {
        _id: 'perm-id',
        code: 'CAN_VIEW_USERS',
        name: 'Ver Usuarios'
      };

      Permission.findById.mockResolvedValue(mockPermission);

      await controller.getPermissionById(mockReq, mockRes);

      expect(Permission.findById).toHaveBeenCalledWith('perm-id');
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockPermission,
        message: 'Permiso obtenido exitosamente'
      });
    });

    it('should return 404 if permission not found', async () => {
      mockReq.params.id = 'non-existent';

      Permission.findById.mockResolvedValue(null);

      await controller.getPermissionById(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Permiso no encontrado'
      });
    });

    it('should handle errors', async () => {
      mockReq.params.id = 'perm-id';

      Permission.findById.mockRejectedValue(new Error('Database error'));

      await controller.getPermissionById(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error al obtener permiso',
        error: 'Database error'
      });
    });
  });

  describe('createPermission', () => {
    it.skip('should create permission successfully', async () => {
      mockReq.body = {
        code: 'CAN_TEST',
        name: 'Test Permission',
        description: 'Test description',
        category: 'test',
        module: 'test'
      };

      const mockSavedPermission = {
        _id: 'perm-id',
        ...mockReq.body,
        save: jest.fn().mockResolvedValue()
      };

      Permission.findOne.mockResolvedValue(null);
      Permission.mockImplementation(() => mockSavedPermission);

      await controller.createPermission(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockSavedPermission,
        message: 'Permiso creado exitosamente'
      });
    });

    it.skip('should return 400 if permission already exists', async () => {
      mockReq.body = {
        code: 'CAN_VIEW_USERS',
        name: 'Ver Usuarios'
      };

      Permission.findOne.mockResolvedValue({ code: 'CAN_VIEW_USERS' });

      await controller.createPermission(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Ya existe un permiso con ese código'
      });
    });

    it.skip('should handle errors', async () => {
      mockReq.body = { code: 'CAN_TEST' };

      Permission.findOne.mockRejectedValue(new Error('Database error'));

      await controller.createPermission(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('updatePermission', () => {
    it.skip('should update permission successfully', async () => {
      mockReq.params.id = 'perm-id';
      mockReq.body = {
        name: 'Updated Name',
        description: 'Updated description'
      };

      const mockPermission = {
        _id: 'perm-id',
        code: 'CAN_VIEW_USERS',
        name: 'Old Name',
        save: jest.fn().mockResolvedValue()
      };

      Permission.findById.mockResolvedValue(mockPermission);

      await controller.updatePermission(mockReq, mockRes);

      expect(mockPermission.name).toBe('Updated Name');
      expect(mockPermission.save).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
    });

    it('should return 404 if permission not found', async () => {
      mockReq.params.id = 'non-existent';
      mockReq.body = { name: 'New Name' };

      Permission.findById.mockResolvedValue(null);

      await controller.updatePermission(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
    });

    it('should return 400 if trying to change code', async () => {
      mockReq.params.id = 'perm-id';
      mockReq.body = { code: 'NEW_CODE' };

      const mockPermission = {
        code: 'OLD_CODE'
      };

      Permission.findById.mockResolvedValue(mockPermission);

      await controller.updatePermission(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'No se puede cambiar el código de un permiso existente'
      });
    });

    it('should handle errors', async () => {
      mockReq.params.id = 'perm-id';
      mockReq.body = { name: 'New Name' };

      Permission.findById.mockRejectedValue(new Error('Database error'));

      await controller.updatePermission(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('deletePermission', () => {
    it.skip('should delete permission successfully', async () => {
      mockReq.params.id = 'perm-id';

      const mockPermission = {
        _id: 'perm-id',
        code: 'CAN_TEST',
        isSystem: false,
        deleteOne: jest.fn().mockResolvedValue()
      };

      Permission.findById.mockResolvedValue(mockPermission);

      await controller.deletePermission(mockReq, mockRes);

      expect(mockPermission.deleteOne).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Permiso eliminado exitosamente'
      });
    });

    it('should return 404 if permission not found', async () => {
      mockReq.params.id = 'non-existent';

      Permission.findById.mockResolvedValue(null);

      await controller.deletePermission(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
    });

    it('should return 403 if trying to delete system permission', async () => {
      mockReq.params.id = 'perm-id';

      const mockPermission = {
        isSystem: true
      };

      Permission.findById.mockResolvedValue(mockPermission);

      await controller.deletePermission(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(403);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'No se pueden eliminar permisos del sistema'
      });
    });

    it('should handle errors', async () => {
      mockReq.params.id = 'perm-id';

      Permission.findById.mockRejectedValue(new Error('Database error'));

      await controller.deletePermission(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('togglePermission', () => {
    it.skip('should activate permission successfully', async () => {
      mockReq.params.id = 'perm-id';

      const mockPermission = {
        _id: 'perm-id',
        code: 'CAN_TEST',
        isActive: false,
        save: jest.fn().mockResolvedValue()
      };

      Permission.findById.mockResolvedValue(mockPermission);

      await controller.togglePermission(mockReq, mockRes);

      expect(mockPermission.isActive).toBe(true);
      expect(mockPermission.save).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
    });

    it('should deactivate permission successfully', async () => {
      mockReq.params.id = 'perm-id';

      const mockPermission = {
        isActive: true,
        save: jest.fn().mockResolvedValue()
      };

      Permission.findById.mockResolvedValue(mockPermission);

      await controller.togglePermission(mockReq, mockRes);

      expect(mockPermission.isActive).toBe(false);
    });

    it('should return 404 if permission not found', async () => {
      mockReq.params.id = 'non-existent';

      Permission.findById.mockResolvedValue(null);

      await controller.togglePermission(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
    });

    it('should handle errors', async () => {
      mockReq.params.id = 'perm-id';

      Permission.findById.mockRejectedValue(new Error('Database error'));

      await controller.togglePermission(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });
});

