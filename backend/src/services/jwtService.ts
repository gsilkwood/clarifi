import jwt, { Secret } from 'jsonwebtoken';
import { JWTPayload } from '../types';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key';
const ACCESS_TOKEN_EXPIRY = process.env.JWT_EXPIRY || '15m';
const REFRESH_TOKEN_EXPIRY = process.env.REFRESH_TOKEN_EXPIRY || '7d';

export const jwtService = {
  generateTokens: (payload: Omit<JWTPayload, 'iat' | 'exp'>) => {
    const secret: Secret = JWT_SECRET as Secret;
    const accessToken = jwt.sign(payload as object, secret, { expiresIn: ACCESS_TOKEN_EXPIRY as any });
    const refreshToken = jwt.sign(payload as object, secret, { expiresIn: REFRESH_TOKEN_EXPIRY as any });

    return { accessToken, refreshToken };
  },

  verifyAccessToken: (token: string): JWTPayload | null => {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
      return decoded;
    } catch (error) {
      return null;
    }
  },

  verifyRefreshToken: (token: string): JWTPayload | null => {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
      return decoded;
    } catch (error) {
      return null;
    }
  },

  decodeToken: (token: string): JWTPayload | null => {
    try {
      const decoded = jwt.decode(token) as JWTPayload;
      return decoded;
    } catch (error) {
      return null;
    }
  },
};
