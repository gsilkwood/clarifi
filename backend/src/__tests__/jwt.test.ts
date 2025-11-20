import { jwtService } from '../services/jwtService';
import { JWTPayload, UserRole } from '../types';

describe('JWT Service', () => {
  const mockPayload: Omit<JWTPayload, 'iat' | 'exp'> = {
    userId: 'test-user-123',
    email: 'test@example.com',
    role: UserRole.LOAN_OFFICER,
  };

  describe('generateTokens', () => {
    it('should generate both access and refresh tokens', () => {
      const { accessToken, refreshToken } = jwtService.generateTokens(mockPayload);

      expect(accessToken).toBeDefined();
      expect(refreshToken).toBeDefined();
      expect(typeof accessToken).toBe('string');
      expect(typeof refreshToken).toBe('string');
      expect(accessToken).not.toEqual(refreshToken);
    });
  });

  describe('verifyAccessToken', () => {
    it('should verify a valid access token', () => {
      const { accessToken } = jwtService.generateTokens(mockPayload);
      const decoded = jwtService.verifyAccessToken(accessToken);

      expect(decoded).not.toBeNull();
      expect(decoded?.userId).toBe(mockPayload.userId);
      expect(decoded?.email).toBe(mockPayload.email);
    });

    it('should return null for invalid token', () => {
      const decoded = jwtService.verifyAccessToken('invalid-token');
      expect(decoded).toBeNull();
    });
  });

  describe('decodeToken', () => {
    it('should decode token without verification', () => {
      const { accessToken } = jwtService.generateTokens(mockPayload);
      const decoded = jwtService.decodeToken(accessToken);

      expect(decoded).not.toBeNull();
      expect(decoded?.userId).toBe(mockPayload.userId);
    });
  });
});
