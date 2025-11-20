import { Response } from 'express';
import { authService } from '../services/authService';
import { LoginRequest, AuthRequest } from '../types';

export const authController = {
  login: async (req: any, res: Response): Promise<void> => {
    try {
      const credentials: LoginRequest = req.body;

      if (!credentials.email || !credentials.password) {
        res.status(400).json({
          error: {
            status: 400,
            message: 'Email and password are required',
            code: 'INVALID_REQUEST',
          },
        });
        return;
      }

      const result = await authService.login(credentials);

      res.status(200).json(result);
      return;
    } catch (error: any) {
      res.status(401).json({
        error: {
          status: 401,
          message: error.message || 'Login failed',
          code: 'LOGIN_FAILED',
        },
      });
      return;
    }
  },

  refresh: async (req: any, res: Response): Promise<void> => {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        res.status(400).json({
          error: {
            status: 400,
            message: 'Refresh token is required',
            code: 'INVALID_REQUEST',
          },
        });
        return;
      }

      const result = await authService.refreshTokens(refreshToken);

      res.status(200).json(result);
      return;
    } catch (error: any) {
      res.status(401).json({
        error: {
          status: 401,
          message: error.message || 'Token refresh failed',
          code: 'REFRESH_FAILED',
        },
      });
      return;
    }
  },

  logout: async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (req.user) {
        await authService.logout(req.user.userId);
      }

      res.status(200).json({ message: 'Logged out successfully' });
      return;
    } catch (error: any) {
      res.status(500).json({
        error: {
          status: 500,
          message: error.message || 'Logout failed',
          code: 'LOGOUT_FAILED',
        },
      });
      return;
    }
  },

  profile: async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          error: { status: 401, message: 'Not authenticated', code: 'UNAUTHORIZED' },
        });
        return;
      }

      res.status(200).json({ user: req.user });
      return;
    } catch (error: any) {
      res.status(500).json({
        error: {
          status: 500,
          message: error.message || 'Failed to get profile',
          code: 'PROFILE_ERROR',
        },
      });
      return;
    }
  },
};
