import 'reflect-metadata';

import {
  describe,
  it,
  expect,
  vi,
  beforeAll,
  beforeEach,
  afterAll,
} from 'vitest';

import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

import request from 'supertest';
import type { App } from 'supertest/types.js';

import { JwtStrategy } from './strategies/jwt.strategy.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { RolesGuard } from './guards/roles.guard.js';

import { AdminController } from '../admin/admin.controller.js';
import { AdminService } from '../admin/admin.service.js';

import { SupportController } from '../support/support.controller.js';
import { SupportService } from '../support/support.service.js';

import { GamesController } from '../games/games.controller.js';
import { GamesService } from '../games/games.service.js';

import { UsersService } from '../users/users.service.js';
import { UserRole } from '../users/entities/user.entity.js';

// Dedicated test secret.
// Never use this secret in production.

const TEST_SECRET =
  'gamevault-isolated-auth-test-secret-2026';

describe('GameVault - Authentication and Role Access', () => {
  let app: INestApplication<App>;

  const jwtService = new JwtService({
    secret: TEST_SECRET,
  });

  const accounts = [
    {
      id: 'admin-1',
      email: 'admin@example.test',
      role: UserRole.ADMIN,
      isActive: true,
    },
    {
      id: 'publisher-1',
      email: 'publisher@example.test',
      role: UserRole.PUBLISHER,
      isActive: true,
    },
    {
      id: 'support-1',
      email: 'support@example.test',
      role: UserRole.SUPPORT,
      isActive: true,
    },
    {
      id: 'customer-1',
      email: 'customer@example.test',
      role: UserRole.CUSTOMER,
      isActive: true,
    },
    {
      id: 'inactive-admin',
      email: 'inactive@example.test',
      role: UserRole.ADMIN,
      isActive: false,
    },
  ];

  const usersService = {
    findOne: vi.fn(async (id: string) => {
      return (
        accounts.find(
          (account) => account.id === id,
        ) ?? null
      );
    }),
  };

  const adminService = {
    getDashboardStats: vi.fn().mockResolvedValue({
      totalUsers: 5,
    }),
  };

  const supportService = {
    getMyTickets: vi.fn().mockResolvedValue([]),

    getAgentDashboard: vi.fn().mockResolvedValue({
      totalAssigned: 0,
    }),
  };

  const gamesService = {
    findAllGames: vi.fn().mockResolvedValue({
      message: 'Games retrieved successfully',
      games: [],
    }),

    findAllPublicGames: vi.fn().mockResolvedValue({
      message: 'Games retrieved successfully',
      games: [],
    }),
  };

  function createToken(
    id: string,
    role: UserRole,
  ): string {
    return jwtService.sign(
      { id, role },
      { expiresIn: '5m' },
    );
  }

  beforeAll(async () => {
    const moduleFixture =
      await Test.createTestingModule({
        imports: [
          PassportModule.register({
            defaultStrategy: 'jwt',
          }),
        ],

        controllers: [
          AdminController,
          SupportController,
          GamesController,
        ],

        providers: [
          JwtStrategy,
          JwtAuthGuard,
          RolesGuard,

          {
            provide: ConfigService,
            useValue: new ConfigService({
              JWT_SECRET: TEST_SECRET,
            }),
          },
          {
            provide: UsersService,
            useValue: usersService,
          },
          {
            provide: AdminService,
            useValue: adminService,
          },
          {
            provide: SupportService,
            useValue: supportService,
          },
          {
            provide: GamesService,
            useValue: gamesService,
          },
        ],
      }).compile();

    app = moduleFixture.createNestApplication();

    await app.init();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  // TEST 1-4: Correct role access

  it.each([
    {
      id: 'admin-1',
      role: UserRole.ADMIN,
      path: '/admin/dashboard',
    },
    {
      id: 'publisher-1',
      role: UserRole.PUBLISHER,
      path: '/games/findAllGames',
    },
    {
      id: 'support-1',
      role: UserRole.SUPPORT,
      path: '/support/agent/dashboard',
    },
    {
      id: 'customer-1',
      role: UserRole.CUSTOMER,
      path: '/support/my-tickets',
    },
  ])(
    'should allow $role to access $path',
    async ({ id, role, path }) => {
      const token = createToken(id, role);

      await request(app.getHttpServer())
        .get(path)
        .set(
          'Authorization',
          `Bearer ${token}`,
        )
        .expect(200);

      expect(
        usersService.findOne,
      ).toHaveBeenCalledWith(id);
    },
  );

  // TEST 5-8: Wrong role access

  it.each([
    {
      id: 'customer-1',
      role: UserRole.CUSTOMER,
      path: '/admin/dashboard',
    },
    {
      id: 'publisher-1',
      role: UserRole.PUBLISHER,
      path: '/admin/dashboard',
    },
    {
      id: 'customer-1',
      role: UserRole.CUSTOMER,
      path: '/support/agent/dashboard',
    },
    {
      id: 'support-1',
      role: UserRole.SUPPORT,
      path: '/games/findAllGames',
    },
  ])(
    'should deny $role access to $path',
    async ({ id, role, path }) => {
      const token = createToken(id, role);

      await request(app.getHttpServer())
        .get(path)
        .set(
          'Authorization',
          `Bearer ${token}`,
        )
        .expect(403);

      expect(
        adminService.getDashboardStats,
      ).not.toHaveBeenCalled();

      expect(
        supportService.getAgentDashboard,
      ).not.toHaveBeenCalled();

      expect(
        gamesService.findAllGames,
      ).not.toHaveBeenCalled();
    },
  );

  // TEST 9: Missing authentication token

  it('should reject a request without a token', async () => {
    await request(app.getHttpServer())
      .get('/admin/dashboard')
      .expect(401);
  });

  // TEST 10: Invalid authentication token

  it('should reject an invalid JWT token', async () => {
    await request(app.getHttpServer())
      .get('/admin/dashboard')
      .set(
        'Authorization',
        'Bearer invalid-token',
      )
      .expect(401);
  });

  // TEST 11: Expired token

  it('should reject an expired JWT token', async () => {
    const token = jwtService.sign(
      {
        id: 'admin-1',
        role: UserRole.ADMIN,
      },
      {
        expiresIn: -60,
      },
    );

    await request(app.getHttpServer())
      .get('/admin/dashboard')
      .set(
        'Authorization',
        `Bearer ${token}`,
      )
      .expect(401);
  });

  // TEST 12: Inactive account

  it('should deny access to an inactive account with a valid token', async () => {
    const token = createToken(
      'inactive-admin',
      UserRole.ADMIN,
    );

    await request(app.getHttpServer())
      .get('/admin/dashboard')
      .set(
        'Authorization',
        `Bearer ${token}`,
      )
      .expect(401);

    expect(
      adminService.getDashboardStats,
    ).not.toHaveBeenCalled();
  });

  // TEST 13: Missing user account

  it('should reject a valid token belonging to a missing user', async () => {
    const token = createToken(
      'missing-user',
      UserRole.ADMIN,
    );

    await request(app.getHttpServer())
      .get('/admin/dashboard')
      .set(
        'Authorization',
        `Bearer ${token}`,
      )
      .expect(401);
  });

  // TEST 14: Current role must override token role

  it('should use the current account role instead of the role in the token', async () => {
    const token = createToken(
      'customer-1',
      UserRole.ADMIN,
    );

    await request(app.getHttpServer())
      .get('/admin/dashboard')
      .set(
        'Authorization',
        `Bearer ${token}`,
      )
      .expect(403);

    expect(
      adminService.getDashboardStats,
    ).not.toHaveBeenCalled();
  });

  // TEST 15: Public endpoint

  it('should allow public access to the game marketplace without a token', async () => {
    await request(app.getHttpServer())
      .get('/games/public/findAllGames')
      .expect(200);

    expect(
      gamesService.findAllPublicGames,
    ).toHaveBeenCalled();
  });

  // TEST 16: Invalid JWT signature

  it('should reject a JWT signed with a different secret', async () => {
    const wrongJwtService = new JwtService({
      secret:
        'different-isolated-test-secret-2026',
    });

    const token = wrongJwtService.sign({
      id: 'admin-1',
      role: UserRole.ADMIN,
    });

    await request(app.getHttpServer())
      .get('/admin/dashboard')
      .set(
        'Authorization',
        `Bearer ${token}`,
      )
      .expect(401);
  });
});