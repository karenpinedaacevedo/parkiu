const AuthController = require('../../../src/adapters/controllers/authController');
const AuthenticateUserCommand = require('../../../src/core/services/features/auth/command/authenticateUser/authenticateUserCommand');
const LogoutUserCommand = require('../../../src/core/services/features/auth/command/logoutUser/logoutUserCommand');
const VerifyTokenCommand = require('../../../src/core/services/features/auth/command/verifyToken/verifyTokenCommand');
const RefreshTokenCommand = require('../../../src/core/services/features/auth/command/refreshToken/refreshTokenCommand');

jest.mock('../../../src/core/utils/logger');
jest.mock('../../../src/core/services/auditService');
jest.mock('../../../src/infrastructure/websocket/realtimeEvents');

const jwt = require('jsonwebtoken');

process.env.NODE_ENV = 'development';
process.env.JWT_SECRET = 'test-secret';
process.env.REFRESH_SECRET = 'test-refresh-secret';

describe('AuthController', () => {
  let controller;
  let mockAuthenticateUserHandler;
  let mockLogoutUserHandler;
  let mockVerifyTokenHandler;
  let mockRefreshTokenHandler;

  beforeEach(() => {
    mockAuthenticateUserHandler = {
      handle: jest.fn()
    };
    mockLogoutUserHandler = {
      handle: jest.fn()
    };
    mockVerifyTokenHandler = {
      handle: jest.fn()
    };
    mockRefreshTokenHandler = {
      handle: jest.fn()
    };

    controller = new AuthController(
      mockAuthenticateUserHandler,
      mockLogoutUserHandler,
      mockVerifyTokenHandler,
      mockRefreshTokenHandler
    );

    jest.clearAllMocks();
  });

  describe('login', () => {
    it('should login successfully', async () => {
      const req = {
        body: {
          username: 'testuser',
          password: 'password123'
        },
        ip: '127.0.0.1',
        connection: { remoteAddress: '127.0.0.1' },
        get: jest.fn().mockReturnValue('test-user-agent'),
        method: 'POST',
        path: '/api/auth/login'
      };

      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      };

      const mockResult = {
        userClient: {
          id: '1',
          username: 'testuser',
          email: 'test@example.com',
          name: 'Test',
          lastName: 'User'
        },
        token: 'jwt-token'
      };

      mockAuthenticateUserHandler.handle.mockResolvedValue(mockResult);

      await controller.login(req, res);

      expect(mockAuthenticateUserHandler.handle).toHaveBeenCalledWith(expect.any(AuthenticateUserCommand));
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Login exitoso',
        user: mockResult.userClient,
        token: mockResult.token,
        refreshToken: expect.any(String)
      });
    });

    it('should return 400 for missing credentials', async () => {
      const req = {
        body: {
          username: 'testuser'
          // Missing password
        }
      };

      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      };

      await controller.login(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Username y password son requeridos'
      });
    });

    it('should return 401 for invalid credentials', async () => {
      const req = {
        body: {
          username: 'testuser',
          password: 'wrongpassword'
        },
        ip: '127.0.0.1',
        connection: { remoteAddress: '127.0.0.1' },
        get: jest.fn().mockReturnValue('test-user-agent'),
        method: 'POST',
        path: '/api/auth/login'
      };

      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      };

      mockAuthenticateUserHandler.handle.mockRejectedValue(new Error('Invalid credentials'));

      await controller.login(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Usuario o contraseña incorrectos',
        error: {
          code: 'ERR_AUTH_001',
          technical: 'Invalid credentials',
          timestamp: expect.any(String)
        },
        success: false
      });
    });
  });

  describe('logout', () => {
    it('should logout successfully', async () => {
      const req = {
        headers: {
          authorization: 'Bearer valid-token'
        },
        user: {
          id: '1',
          username: 'testuser',
          email: 'test@example.com',
          name: 'Test',
          lastName: 'User'
        },
        ip: '127.0.0.1',
        connection: { remoteAddress: '127.0.0.1' },
        get: jest.fn().mockReturnValue('test-user-agent'),
        method: 'POST',
        path: '/api/auth/logout'
      };

      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      };

      mockLogoutUserHandler.handle.mockResolvedValue({ success: true });

      await controller.logout(req, res);

      expect(mockLogoutUserHandler.handle).toHaveBeenCalledWith(expect.any(LogoutUserCommand));
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Logout exitoso',
        result: { success: true }
      });
    });

    it('should return 400 for missing token', async () => {
      const req = {
        headers: {}
      };

      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      };

      await controller.logout(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Token no proporcionado o mal formado'
      });
    });

    it('should return 400 for malformed token', async () => {
      const req = {
        headers: {
          authorization: 'InvalidToken'
        }
      };

      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      };

      await controller.logout(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Token no proporcionado o mal formado'
      });
    });
  });

  describe('verifyToken', () => {
    it('should verify token successfully', async () => {
      const req = {
        body: {
          token: 'valid-token'
        }
      };

      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      };

      mockVerifyTokenHandler.handle.mockResolvedValue(true);

      await controller.verifyToken(req, res);

      expect(mockVerifyTokenHandler.handle).toHaveBeenCalledWith(expect.any(VerifyTokenCommand));
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        valid: true
      });
    });

    it('should return 400 for missing token', async () => {
      const req = {
        body: {}
      };

      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      };

      await controller.verifyToken(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Token requerido'
      });
    });

    it('should return 401 for invalid token', async () => {
      const req = {
        body: {
          token: 'invalid-token'
        }
      };

      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      };

      mockVerifyTokenHandler.handle.mockRejectedValue(new Error('Invalid token'));

      await controller.verifyToken(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Error al verificar el token',
        error: 'Invalid token'
      });
    });
  });

  describe('refreshToken', () => {
    it('should refresh token successfully', async () => {
      const validRefreshToken = jwt.sign(
        { id: '1', username: 'testuser' },
        process.env.REFRESH_SECRET,
        { expiresIn: '7d' }
      );

      const req = {
        body: {
          refreshToken: validRefreshToken
        }
      };

      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      };

      await controller.refreshToken(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Token refrescado exitosamente',
        token: expect.any(String)
      });
    });

    it('should return 400 for missing refresh token', async () => {
      const req = {
        body: {}
      };

      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      };

      await controller.refreshToken(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Refresh token requerido'
      });
    });

    it('should return 401 for invalid refresh token', async () => {
      const req = {
        body: {
          refreshToken: 'invalid-refresh-token'
        }
      };

      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      };

      await controller.refreshToken(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Refresh token inválido o expirado'
      });
    });
  });
});