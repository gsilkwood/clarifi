import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';
import { jwtService } from './jwtService';
import { LoginRequest, AuthResponse, UserRole } from '../types';

const prisma = new PrismaClient();

export const authService = {
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    const { email, password } = credentials;

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new Error('Invalid email or password');
    }

    if (!user.isActive) {
      throw new Error('User account is inactive');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Generate tokens
    const { accessToken, refreshToken } = jwtService.generateTokens({
      userId: user.id,
      email: user.email,
      role: user.role as unknown as UserRole,
    });

    // Return user without password
    const { password: _, ...userWithoutPassword } = user;

    return {
      accessToken,
      refreshToken,
      user: {
        ...userWithoutPassword,
        role: userWithoutPassword.role as unknown as UserRole,
      },
    };
  },

  logout: async (userId: string): Promise<void> => {
    // Optionally log logout action
    await prisma.auditLog.create({
      data: {
        userId,
        entityType: 'User',
        entityId: userId,
        action: 'LOGOUT',
      },
    });
  },

  refreshTokens: async (refreshToken: string): Promise<AuthResponse> => {
    const decoded = jwtService.verifyRefreshToken(refreshToken);

    if (!decoded) {
      throw new Error('Invalid refresh token');
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    });

    if (!user || !user.isActive) {
      throw new Error('User not found or inactive');
    }

    // Generate new tokens
    const tokens = jwtService.generateTokens({
      userId: user.id,
      email: user.email,
      role: user.role as unknown as UserRole,
    });

    const { password: _, ...userWithoutPassword } = user;

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        ...userWithoutPassword,
        role: userWithoutPassword.role as unknown as UserRole,
      },
    };
  },

  hashPassword: async (password: string): Promise<string> => {
    return bcrypt.hash(password, 12);
  },

  verifyPassword: async (password: string, hashedPassword: string): Promise<boolean> => {
    return bcrypt.compare(password, hashedPassword);
  },
};
