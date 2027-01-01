import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, Controller, Get, UseGuards } from '@nestjs/common';
import { PassportModule, AuthGuard } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { createHmac } from 'node:crypto';
import request from 'supertest';

import { JwtStrategy } from '../../src/auth/strategies/jwt.strategy.js';
import { UsersService } from '../../src/users/users.service.js';

const JWT_SECRET = 'test-secret-key-at-least-32-characters-long';

@Controller('protected-test')
class ProtectedTestController {
  @Get()
  @UseGuards(AuthGuard('jwt'))
  getProtectedResource() {
    return { message: 'Access granted' };
  }
}

function createToken(algorithm: string, secret: string): string {
  const header = Buffer.from(
    JSON.stringify({ alg: algorithm, typ: 'JWT' }),
  ).toString('base64url');

  const payload = Buffer.from(JSON.stringify({ id: 'test-user-id' })).toString(
    'base64url',
  );

  const signingInput = `${header}.${payload}`;

  const signature = createHmac(
    algorithm === 'HS384' ? 'sha384' : 'sha256',
    secret,
  )
    .update(signingInput)
    .digest('base64url');

  return `${signingInput}.${signature}`;
}

describe('JWT Security (e2e)', () => {
  let app: INestApplication;

  const mockUsersService = {
    findOne: async () => ({
      id: 'test-user-id',
      email: 'test@gmail.com',
      role: 'customer',
      isActive: true,
    }),
  };

  beforeAll(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [PassportModule.register({ defaultStrategy: 'jwt' })],
      controllers: [ProtectedTestController],
      providers: [
        JwtStrategy,
        {
          provide: ConfigService,
          useValue: {
            get: () => JWT_SECRET,
          },
        },
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    }).compile();

    app = moduleRef.createNestApplication();

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('should accept a valid HS256 token', async () => {
    const token = createToken('HS256', JWT_SECRET);

    const response = await request(app.getHttpServer())
      .get('/protected-test')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Access granted');
  });

  it('should reject an HS384 token', async () => {
    const token = createToken('HS384', JWT_SECRET);

    const response = await request(app.getHttpServer())
      .get('/protected-test')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(401);
  });

  it('should reject a token with an invalid signature', async () => {
    const token = createToken(
      'HS256',
      'different-secret-key-at-least-32-characters',
    );

    const response = await request(app.getHttpServer())
      .get('/protected-test')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(401);
  });
});
