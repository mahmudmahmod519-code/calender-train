import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { AuthService } from './auth.service';
import { DatabaseService } from '../../database/database.service';

describe('AuthService', () => {
  let service: AuthService;
  let db: { findOne: ReturnType<typeof vi.fn> };
  let jwt: { sign: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    db = { findOne: vi.fn() };
    jwt = { sign: vi.fn().mockReturnValue('mock-jwt-token') };
    service = new AuthService(
      db as unknown as DatabaseService,
      jwt as unknown as JwtService,
    );
  });

  it('registers a new admin user and returns a token', async () => {
    db.findOne
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ id: '1', email: 'admin@test.com', name: 'Admin' });

    const result = await service.register({
      email: 'admin@test.com',
      name: 'Admin',
      password: 'password123',
    });

    expect(result.token).toBe('mock-jwt-token');
    expect(result.user.email).toBe('admin@test.com');
  });

  it('throws ConflictException when email is already registered', async () => {
    db.findOne.mockResolvedValueOnce({ id: '1' });

    await expect(
      service.register({
        email: 'admin@test.com',
        name: 'Admin',
        password: 'password123',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('logs in with valid credentials', async () => {
    const hash = await bcrypt.hash('password123', 10);
    db.findOne.mockResolvedValueOnce({
      id: '1',
      email: 'admin@test.com',
      name: 'Admin',
      password: hash,
    });

    const result = await service.login({
      email: 'admin@test.com',
      password: 'password123',
    });

    expect(result.token).toBe('mock-jwt-token');
    expect(result.user).toEqual({ id: '1', email: 'admin@test.com', name: 'Admin' });
  });

  it('throws UnauthorizedException for invalid credentials', async () => {
    db.findOne.mockResolvedValueOnce(null);

    await expect(
      service.login({ email: 'wrong@test.com', password: 'password123' }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
