import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { AuthController } from '../../src/auth/auth.controller.js';
import { AuthService } from '../../src/auth/auth.service.js';
import { JwtAuthGuard } from '../../src/auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../src/auth/guards/roles.guard.js';
import request from 'supertest';

describe('AuthController rate limiting (e2e)', () => {
  let app: any;

  const mockAuthService = {
    login: vi.fn().mockResolvedValue('test-access-token'),
    registration: vi.fn(),
    createStaffUser: vi.fn(),
  };

  beforeAll(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [
        ThrottlerModule.forRoot([
          {
            name: 'default',
            ttl: 60000,
            limit: 5,
          },
        ]),
      ],
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
        ThrottlerGuard,
        JwtAuthGuard,
        RolesGuard,
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleRef.createNestApplication();

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('should block the sixth login request within 60 seconds', async () => {
    const loginData = {
      email: 'test@gmail.com',
      password: 'TestPassword123',
    };

    // First five requests should succeed.
    for (let i = 0; i < 5; i++) {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginData);

      expect(response.status).toBe(200);
      expect(response.body).toBeDefined();
    }

    // Sixth request should be blocked.
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send(loginData);

    expect(response.status).toBe(429);
    expect(response.body.statusCode).toBe(429);
  });
});
