const RequestPasswordResetHandler = require('../../../../../src/core/services/features/passwordReset/commands/requestPasswordReset/requestPasswordResetHandler');

jest.mock('../../../../../src/core/utils/logger');

describe('RequestPasswordResetHandler', () => {
  let handler;
  let mockUserRepository;
  let mockTokenRepository;
  let mockEmailService;

  beforeEach(() => {
    mockUserRepository = {
      findByEmail: jest.fn()
    };
    mockTokenRepository = {
      createToken: jest.fn()
    };
    mockEmailService = {
      sendPasswordResetEmail: jest.fn()
    };
    handler = new RequestPasswordResetHandler(
      mockUserRepository,
      mockTokenRepository,
      mockEmailService
    );
    jest.clearAllMocks();
    process.env.FRONTEND_URL = 'http://localhost:3000';
    process.env.NODE_ENV = 'development';
  });

  describe('handle', () => {
    it('should process password reset request successfully', async () => {
      const user = {
        _id: 'user-123',
        email: 'test@example.com',
        isActive: true
      };

      const resetToken = {
        _id: 'token-123',
        token: 'reset-token-abc',
        userId: user._id,
        email: user.email
      };

      mockUserRepository.findByEmail.mockResolvedValue(user);
      mockTokenRepository.createToken.mockResolvedValue(resetToken);
      mockEmailService.sendPasswordResetEmail.mockResolvedValue({ success: true });

      const command = {
        email: 'test@example.com',
        requestIp: '192.168.1.1',
        validate: jest.fn().mockReturnValue([])
      };

      const result = await handler.handle(command);

      expect(command.validate).toHaveBeenCalledTimes(1);
      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith('test@example.com');
      expect(mockTokenRepository.createToken).toHaveBeenCalledWith(
        'user-123',
        'test@example.com',
        '192.168.1.1'
      );
      expect(mockEmailService.sendPasswordResetEmail).toHaveBeenCalledWith(
        'test@example.com',
        'reset-token-abc'
      );
      expect(result).toEqual({
        success: true,
        message: 'Si el email existe en nuestro sistema, recibirás un enlace de recuperación',
        emailSent: true,
        emailSimulated: undefined,
        resetLink: undefined // No expuesto en producción cuando email es exitoso
      });
    });

    it('should not reveal if user does not exist (security)', async () => {
      mockUserRepository.findByEmail.mockResolvedValue(null);

      const command = {
        email: 'nonexistent@example.com',
        requestIp: '192.168.1.1',
        validate: jest.fn().mockReturnValue([])
      };

      const result = await handler.handle(command);

      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith('nonexistent@example.com');
      expect(mockTokenRepository.createToken).not.toHaveBeenCalled();
      expect(mockEmailService.sendPasswordResetEmail).not.toHaveBeenCalled();
      expect(result).toEqual({
        success: true,
        message: 'Si el email existe en nuestro sistema, recibirás un enlace de recuperación',
        userNotFound: true
      });
    });

    it('should not reveal if user is inactive (security)', async () => {
      const inactiveUser = {
        _id: 'user-123',
        email: 'inactive@example.com',
        isActive: false
      };

      mockUserRepository.findByEmail.mockResolvedValue(inactiveUser);

      const command = {
        email: 'inactive@example.com',
        requestIp: '192.168.1.1',
        validate: jest.fn().mockReturnValue([])
      };

      const result = await handler.handle(command);

      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith('inactive@example.com');
      expect(mockTokenRepository.createToken).not.toHaveBeenCalled();
      expect(mockEmailService.sendPasswordResetEmail).not.toHaveBeenCalled();
      expect(result).toEqual({
        success: true,
        message: 'Si el email existe en nuestro sistema, recibirás un enlace de recuperación',
        userInactive: true
      });
    });

    it('should handle email sending failure gracefully', async () => {
      const user = {
        _id: 'user-123',
        email: 'test@example.com',
        isActive: true
      };

      const resetToken = {
        _id: 'token-123',
        token: 'reset-token-abc',
        userId: user._id,
        email: user.email
      };

      mockUserRepository.findByEmail.mockResolvedValue(user);
      mockTokenRepository.createToken.mockResolvedValue(resetToken);
      mockEmailService.sendPasswordResetEmail.mockResolvedValue({
        success: false,
        error: 'SMTP error'
      });

      const command = {
        email: 'test@example.com',
        requestIp: '192.168.1.1',
        validate: jest.fn().mockReturnValue([])
      };

      const result = await handler.handle(command);

      expect(result.success).toBe(true); // Siempre success para no revelar info
      expect(result.emailSent).toBe(false);
      expect(result.resetLink).toBeDefined(); // En dev, exponer link si email falla
    });

    it('should handle simulated email (missing config)', async () => {
      const user = {
        _id: 'user-123',
        email: 'test@example.com',
        isActive: true
      };

      const resetToken = {
        _id: 'token-123',
        token: 'reset-token-abc',
        userId: user._id,
        email: user.email
      };

      mockUserRepository.findByEmail.mockResolvedValue(user);
      mockTokenRepository.createToken.mockResolvedValue(resetToken);
      mockEmailService.sendPasswordResetEmail.mockResolvedValue({
        success: false,
        simulated: true
      });

      const command = {
        email: 'test@example.com',
        requestIp: '192.168.1.1',
        validate: jest.fn().mockReturnValue([])
      };

      const result = await handler.handle(command);

      expect(result.emailSimulated).toBe(true);
      expect(result.resetLink).toBeDefined();
    });

    it('should trim and lowercase email', async () => {
      const user = {
        _id: 'user-123',
        email: 'test@example.com',
        isActive: true
      };

      mockUserRepository.findByEmail.mockResolvedValue(user);
      mockTokenRepository.createToken.mockResolvedValue({
        token: 'abc',
        userId: user._id
      });
      mockEmailService.sendPasswordResetEmail.mockResolvedValue({ success: true });

      const command = {
        email: '  TEST@EXAMPLE.COM  ',
        requestIp: '192.168.1.1',
        validate: jest.fn().mockReturnValue([])
      };

      await handler.handle(command);

      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith('test@example.com');
    });

    it('should throw error on validation failure', async () => {
      const command = {
        email: '',
        requestIp: '192.168.1.1',
        validate: jest.fn().mockReturnValue(['Email es requerido'])
      };

      await expect(handler.handle(command)).rejects.toThrow('Errores de validación: Email es requerido');
      expect(mockUserRepository.findByEmail).not.toHaveBeenCalled();
    });
  });
});

