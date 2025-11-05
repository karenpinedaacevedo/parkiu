const VerifyResetTokenHandler = require('../../../../../src/core/services/features/passwordReset/queries/verifyResetToken/verifyResetTokenHandler');
const VerifyResetTokenQuery = require('../../../../../src/core/services/features/passwordReset/queries/verifyResetToken/verifyResetTokenQuery');

jest.mock('../../../../../src/core/utils/logger');

describe('VerifyResetTokenHandler', () => {
  let handler;
  let mockRepository;

  beforeEach(() => {
    mockRepository = {
      findByToken: jest.fn()
    };
    handler = new VerifyResetTokenHandler(mockRepository);
    jest.clearAllMocks();
  });

  describe('handle', () => {
    it('should verify valid token successfully', async () => {
      const resetToken = {
        _id: 'token-123',
        token: 'valid-token',
        email: 'test@example.com',
        expiresAt: new Date(Date.now() + 3600000), // 1 hour from now
        isUsed: false
      };

      mockRepository.findByToken.mockResolvedValue(resetToken);

      const query = new VerifyResetTokenQuery({ token: 'valid-token' });
      const result = await handler.handle(query);

      expect(mockRepository.findByToken).toHaveBeenCalledTimes(1);
      expect(mockRepository.findByToken).toHaveBeenCalledWith('valid-token');
      expect(result).toEqual({
        email: 'test@example.com',
        expiresAt: resetToken.expiresAt
      });
    });

    it('should throw error if token is invalid', async () => {
      mockRepository.findByToken.mockResolvedValue(null);

      const query = new VerifyResetTokenQuery({ token: 'invalid-token' });

      await expect(handler.handle(query)).rejects.toThrow('Token inválido o expirado');
      expect(mockRepository.findByToken).toHaveBeenCalledTimes(1);
    });

    it('should throw error if token is missing', async () => {
      const query = new VerifyResetTokenQuery({ token: null });

      await expect(handler.handle(query)).rejects.toThrow('Errores de validación: Token es requerido');
      expect(mockRepository.findByToken).not.toHaveBeenCalled();
    });

    it('should handle repository errors', async () => {
      mockRepository.findByToken.mockRejectedValue(new Error('Database error'));

      const query = new VerifyResetTokenQuery({ token: 'some-token' });

      await expect(handler.handle(query)).rejects.toThrow('Database error');
    });

    it('should return only email and expiresAt', async () => {
      const resetToken = {
        _id: 'token-123',
        token: 'valid-token',
        email: 'test@example.com',
        userId: 'user-123',
        expiresAt: new Date(Date.now() + 3600000),
        isUsed: false,
        ipAddress: '192.168.1.1'
      };

      mockRepository.findByToken.mockResolvedValue(resetToken);

      const query = new VerifyResetTokenQuery({ token: 'valid-token' });
      const result = await handler.handle(query);

      // Verificar que solo devuelve email y expiresAt
      expect(result).toHaveProperty('email');
      expect(result).toHaveProperty('expiresAt');
      expect(result).not.toHaveProperty('_id');
      expect(result).not.toHaveProperty('token');
      expect(result).not.toHaveProperty('userId');
      expect(result).not.toHaveProperty('isUsed');
    });

    it('should handle expired token (findByToken should return null)', async () => {
      // El repository debería filtrar tokens expirados
      mockRepository.findByToken.mockResolvedValue(null);

      const query = new VerifyResetTokenQuery({ token: 'expired-token' });

      await expect(handler.handle(query)).rejects.toThrow('Token inválido o expirado');
    });
  });
});

