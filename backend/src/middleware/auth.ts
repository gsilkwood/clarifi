import { Response, NextFunction } from 'express';
import { jwtService } from '../services/jwtService';
import { AuthRequest } from '../types';

export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        error: {
          status: 401,
          message: 'Missing or invalid authorization header',
          code: 'UNAUTHORIZED',
        },
      });
      return;
    }

    const token = authHeader.substring(7);
    const decoded = jwtService.verifyAccessToken(token);

     if (!decoded) {
      res.status(401).json({
        error: {
          status: 401,
          message: 'Invalid or expired token',
          code: 'UNAUTHORIZED',
        },
      });
      return;
    }

    req.user = {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
    };

    return next();
  } catch (_error) {
    res.status(401).json({
      error: {
        status: 401,
        message: 'Authentication failed',
        code: 'UNAUTHORIZED',
      },
    });
    return;
  }
};

export const optionalAuthMiddleware = (req: AuthRequest, _res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = jwtService.verifyAccessToken(token);

      if (decoded) {
        req.user = {
          userId: decoded.userId,
          email: decoded.email,
          role: decoded.role,
        };
      }
    }
  } catch (error) {
    // Silently fail for optional auth
  }

  return next();
};
