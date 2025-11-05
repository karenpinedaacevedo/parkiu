const ResetPasswordHandler = require('../../../../../src/core/services/features/passwordReset/commands/resetPassword/resetPasswordHandler');
const bcrypt = require('bcryptjs');

jest.mock('../../../../../src/core/utils/logger');
jest.mock('bcryptjs');

describe('ResetPasswordHandler', () => {
  let handler;
  let mockUserRepository;
  let mockTokenRepository;

  beforeEach(() => {
    mockUserRepository = {
      findById: jest.fn(),
      updatePassword: jest.fn()
    };
    mockTokenRepository = {
      findByToken: jest.fn(),
      markAsUsed: jest.fn()
    };
    handler = new ResetPasswordHandler(mockUserRepository, mockTokenRepository);
    jest.clearAllMocks();
  });

  describe('handle', () => {
    it('should reset password successfully', async () => {
      const resetToken = {
        _id: 'token-123',
        token: 'valid-token',
        userId: 'user-123',
        email: 'test@example.com'
      };

      const user = {
        _id: 'user-123',
        email: 'test@example.com',
        password: '$2a$10$oldHashedPassword'
      };

      mockTokenRepository.findByToken.mockResolvedValue(resetToken);
      mockUserRepository.findById.mockResolvedValue(user);
      bcrypt.compare.mockResolvedValue(false); // Nueva contraseña es diferente
      bcrypt.hash.mockResolvedValue('$2a$10$newHashedPassword');
      mockUserRepository.updatePassword.mockResolvedValue(true);
      mockTokenRepository.markAsUsed.mockResolvedValue(true);

      const command = {
        token: 'valid-token',
        newPassword: 'NewPassword123!',
        requestIp: '192.168.1.1',
        validate: jest.fn().mockReturnValue([])
      };

      const result = await handler.handle(command);

      expect(command.validate).toHaveBeenCalledTimes(1);
      expect(mockTokenRepository.findByToken).toHaveBeenCalledWith('valid-token');
      expect(mockUserRepository.findById).toHaveBeenCalledWith('user-123');
      expect(bcrypt.compare).toHaveBeenCalledWith('NewPassword123!', user.password);
      expect(bcrypt.hash).toHaveBeenCalledWith('NewPassword123!', 10);
      expect(mockUserRepository.updatePassword).toHaveBeenCalledWith('user-123', '$2a$10$newHashedPassword');
      expect(mockTokenRepository.markAsUsed).toHaveBeenCalledWith('token-123', '192.168.1.1');
      expect(result).toEqual({
        success: true,
        message: 'Contraseña restablecida exitosamente. Ya puedes iniciar sesión con tu nueva contraseña.',
        userId: 'user-123',
        email: 'test@example.com'
      });
    });

    it('should throw error if token is invalid', async () => {
      mockTokenRepository.findByToken.mockResolvedValue(null);

      const command = {
        token: 'invalid-token',
        newPassword: 'NewPassword123!',
        requestIp: '192.168.1.1',
        validate: jest.fn().mockReturnValue([])
      };

      await expect(handler.handle(command)).rejects.toThrow('Token inválido o expirado');
      expect(mockUserRepository.findById).not.toHaveBeenCalled();
    });

    it('should throw error if user not found', async () => {
      const resetToken = {
        _id: 'token-123',
        token: 'valid-token',
        userId: 'nonexistent-user'
      };

      mockTokenRepository.findByToken.mockResolvedValue(resetToken);
      mockUserRepository.findById.mockResolvedValue(null);

      const command = {
        token: 'valid-token',
        newPassword: 'NewPassword123!',
        requestIp: '192.168.1.1',
        validate: jest.fn().mockReturnValue([])
      };

      await expect(handler.handle(command)).rejects.toThrow('Usuario no encontrado');
    });

    it('should throw error if new password is same as current', async () => {
      const resetToken = {
        _id: 'token-123',
        token: 'valid-token',
        userId: 'user-123'
      };

      const user = {
        _id: 'user-123',
        email: 'test@example.com',
        password: '$2a$10$currentHashedPassword'
      };

      mockTokenRepository.findByToken.mockResolvedValue(resetToken);
      mockUserRepository.findById.mockResolvedValue(user);
      bcrypt.compare.mockResolvedValue(true); // Misma contraseña

      const command = {
        token: 'valid-token',
        newPassword: 'CurrentPassword123!',
        requestIp: '192.168.1.1',
        validate: jest.fn().mockReturnValue([])
      };

      await expect(handler.handle(command)).rejects.toThrow('La nueva contraseña debe ser diferente a la actual');
      expect(mockUserRepository.updatePassword).not.toHaveBeenCalled();
      expect(mockTokenRepository.markAsUsed).not.toHaveBeenCalled();
    });

    it('should throw error on validation failure', async () => {
      const command = {
        token: '',
        newPassword: '',
        requestIp: '192.168.1.1',
        validate: jest.fn().mockReturnValue(['Token y nueva contraseña son requeridos'])
      };

      await expect(handler.handle(command)).rejects.toThrow('Errores de validación: Token y nueva contraseña son requeridos');
      expect(mockTokenRepository.findByToken).not.toHaveBeenCalled();
    });

    it('should handle repository errors', async () => {
      const resetToken = {
        _id: 'token-123',
        token: 'valid-token',
        userId: 'user-123'
      };

      mockTokenRepository.findByToken.mockResolvedValue(resetToken);
      mockUserRepository.findById.mockRejectedValue(new Error('Database error'));

      const command = {
        token: 'valid-token',
        newPassword: 'NewPassword123!',
        requestIp: '192.168.1.1',
        validate: jest.fn().mockReturnValue([])
      };

      await expect(handler.handle(command)).rejects.toThrow('Database error');
    });

    it('should hash password with bcrypt salt rounds 10', async () => {
      const resetToken = {
        _id: 'token-123',
        token: 'valid-token',
        userId: 'user-123'
      };

      const user = {
        _id: 'user-123',
        email: 'test@example.com',
        password: '$2a$10$oldHash'
      };

      mockTokenRepository.findByToken.mockResolvedValue(resetToken);
      mockUserRepository.findById.mockResolvedValue(user);
      bcrypt.compare.mockResolvedValue(false);
      bcrypt.hash.mockResolvedValue('$2a$10$newHash');

      const command = {
        token: 'valid-token',
        newPassword: 'SecurePass123!',
        requestIp: '192.168.1.1',
        validate: jest.fn().mockReturnValue([])
      };

      await handler.handle(command);

      expect(bcrypt.hash).toHaveBeenCalledWith('SecurePass123!', 10);
    });

    it('should mark token as used after successful reset', async () => {
      const resetToken = {
        _id: 'token-456',
        token: 'valid-token',
        userId: 'user-123'
      };

      const user = {
        _id: 'user-123',
        email: 'test@example.com',
        password: '$2a$10$oldHash'
      };

      mockTokenRepository.findByToken.mockResolvedValue(resetToken);
      mockUserRepository.findById.mockResolvedValue(user);
      bcrypt.compare.mockResolvedValue(false);
      bcrypt.hash.mockResolvedValue('$2a$10$newHash');

      const command = {
        token: 'valid-token',
        newPassword: 'NewPass123!',
        requestIp: '10.0.0.1',
        validate: jest.fn().mockReturnValue([])
      };

      await handler.handle(command);

      expect(mockTokenRepository.markAsUsed).toHaveBeenCalledWith('token-456', '10.0.0.1');
    });
  });
});

