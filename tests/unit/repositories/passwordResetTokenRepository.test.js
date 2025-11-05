const PasswordResetTokenRepository = require('../../../src/infrastructure/repositories/passwordResetTokenRepository');
const PasswordResetToken = require('../../../src/core/domain/models/PasswordResetToken');

jest.mock('../../../src/core/domain/models/PasswordResetToken');
jest.mock('../../../src/core/utils/logger');

describe('PasswordResetTokenRepository', () => {
  let repository;

  beforeEach(() => {
    repository = new PasswordResetTokenRepository();
    jest.clearAllMocks();
  });

  describe('createToken', () => {
    it('should create new token and invalidate old ones', async () => {
      const userId = '507f1f77bcf86cd799439011';
      const email = 'test@example.com';
      const requestIp = '192.168.1.1';
      
      const mockToken = 'abc123';
      PasswordResetToken.generateToken = jest.fn().mockReturnValue(mockToken);
      
      const mockSave = jest.fn().mockResolvedValue();
      PasswordResetToken.updateMany.mockResolvedValue({ modifiedCount: 1 });
      PasswordResetToken.mockImplementation(() => ({
        userId,
        email,
        token: mockToken,
        requestIp,
        save: mockSave
      }));

      const result = await repository.createToken(userId, email, requestIp);

      expect(PasswordResetToken.updateMany).toHaveBeenCalledWith(
        { userId, used: false },
        { used: true, usedAt: expect.any(Date) }
      );
      expect(PasswordResetToken.generateToken).toHaveBeenCalled();
      expect(mockSave).toHaveBeenCalled();
      expect(result.token).toBe(mockToken);
    });

    it('should handle creation errors', async () => {
      PasswordResetToken.updateMany.mockRejectedValue(new Error('Database error'));

      await expect(repository.createToken('userId', 'email@test.com', '127.0.0.1'))
        .rejects
        .toThrow('Database error');
    });
  });

  describe('findByToken', () => {
    it('should find valid token', async () => {
      const mockToken = {
        token: 'abc123',
        userId: '507f1f77bcf86cd799439011',
        used: false
      };

      PasswordResetToken.findOne.mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockToken)
      });

      const result = await repository.findByToken('abc123');

      expect(PasswordResetToken.findOne).toHaveBeenCalledWith({
        token: 'abc123',
        used: false,
        expiresAt: { $gt: expect.any(Date) }
      });
      expect(result).toEqual(mockToken);
    });

    it('should return null for expired token', async () => {
      PasswordResetToken.findOne.mockReturnValue({
        populate: jest.fn().mockResolvedValue(null)
      });

      const result = await repository.findByToken('expired-token');

      expect(result).toBeNull();
    });

    it('should return null for used token', async () => {
      PasswordResetToken.findOne.mockReturnValue({
        populate: jest.fn().mockResolvedValue(null)
      });

      const result = await repository.findByToken('used-token');

      expect(result).toBeNull();
    });

    it('should handle errors', async () => {
      PasswordResetToken.findOne.mockImplementation(() => {
        throw new Error('Database error');
      });

      await expect(repository.findByToken('abc123'))
        .rejects
        .toThrow('Database error');
    });
  });

  describe('markAsUsed', () => {
    it('should mark token as used', async () => {
      const tokenId = '507f1f77bcf86cd799439011';
      const usedIp = '192.168.1.1';

      PasswordResetToken.findByIdAndUpdate.mockResolvedValue();

      await repository.markAsUsed(tokenId, usedIp);

      expect(PasswordResetToken.findByIdAndUpdate).toHaveBeenCalledWith(tokenId, {
        used: true,
        usedAt: expect.any(Date),
        usedIp
      });
    });

    it('should handle errors', async () => {
      PasswordResetToken.findByIdAndUpdate.mockRejectedValue(new Error('Update failed'));

      await expect(repository.markAsUsed('tokenId', '127.0.0.1'))
        .rejects
        .toThrow('Update failed');
    });
  });

  describe('getActiveTokensByUser', () => {
    it('should get active tokens', async () => {
      const userId = '507f1f77bcf86cd799439011';
      const mockTokens = [
        { token: 'abc123', used: false, expiresAt: new Date(Date.now() + 3600000) },
        { token: 'def456', used: false, expiresAt: new Date(Date.now() + 7200000) }
      ];

      PasswordResetToken.find.mockResolvedValue(mockTokens);

      const result = await repository.getActiveTokensByUser(userId);

      expect(PasswordResetToken.find).toHaveBeenCalledWith({
        userId,
        used: false,
        expiresAt: { $gt: expect.any(Date) }
      });
      expect(result).toEqual(mockTokens);
      expect(result).toHaveLength(2);
    });

    it('should return empty array if no active tokens', async () => {
      PasswordResetToken.find.mockResolvedValue([]);

      const result = await repository.getActiveTokensByUser('userId');

      expect(result).toEqual([]);
    });

    it('should handle errors', async () => {
      PasswordResetToken.find.mockRejectedValue(new Error('Database error'));

      await expect(repository.getActiveTokensByUser('userId'))
        .rejects
        .toThrow('Database error');
    });
  });

  describe('cleanExpiredTokens', () => {
    it('should clean expired tokens', async () => {
      PasswordResetToken.deleteMany.mockResolvedValue({ deletedCount: 5 });

      const result = await repository.cleanExpiredTokens();

      expect(PasswordResetToken.deleteMany).toHaveBeenCalledWith({
        expiresAt: { $lt: expect.any(Date) }
      });
      expect(result).toBe(5);
    });

    it('should return 0 if no expired tokens', async () => {
      PasswordResetToken.deleteMany.mockResolvedValue({ deletedCount: 0 });

      const result = await repository.cleanExpiredTokens();

      expect(result).toBe(0);
    });

    it('should handle errors', async () => {
      PasswordResetToken.deleteMany.mockRejectedValue(new Error('Delete failed'));

      await expect(repository.cleanExpiredTokens())
        .rejects
        .toThrow('Delete failed');
    });
  });
});

