
import 'reflect-metadata';

import { describe, expect, it, vi } from 'vitest';

import {
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import type { Repository } from 'typeorm';

import { AdminService } from './admin.service.js';

import {
  UserRole,
  type User,
} from '../users/entities/user.entity.js';

import type { Category } from '../categories/entities/category.entity.js';

describe('AdminService - Email Normalization', () => {
  function setup() {
    const staff = {
      id: 'staff-1',
      fullName: 'Test Staff',
      email: 'old@example.test',
      password: 'mock-password-hash',
      role: UserRole.SUPPORT,
      isActive: true,
    };

    const userRepository = {
      findOne: vi.fn(),
      save: vi.fn((user: User) =>
        Promise.resolve(user),
      ),
    };

    const categoryRepository = {};

    const service = new AdminService(
      userRepository as unknown as Repository<User>,
      categoryRepository as unknown as Repository<Category>,
    );

    return {
      service,
      staff,
      userRepository,
    };
  }

  it('should normalize mixed-case email before saving', async () => {
    const { service, staff, userRepository } = setup();

    userRepository.findOne
      .mockResolvedValueOnce(staff)
      .mockResolvedValueOnce(null);

    const result = await service.updateStaff(
      'staff-1',
      {
        email: '  New.Email@Example.test  ',
      },
    );

    expect(result.staff.email).toBe(
      'new.email@example.test',
    );

    expect(userRepository.findOne)
      .toHaveBeenNthCalledWith(2, {
        where: {
          email: 'new.email@example.test',
        },
      });

    expect(userRepository.save)
      .toHaveBeenCalledTimes(1);

    expect(result.staff)
      .not.toHaveProperty('password');
  });

  it('should reject an existing email after normalization', async () => {
    const { service, staff, userRepository } = setup();

    userRepository.findOne
      .mockResolvedValueOnce(staff)
      .mockResolvedValueOnce({
        id: 'another-user',
        email: 'duplicate@example.test',
      });

    await expect(
      service.updateStaff('staff-1', {
        email: 'Duplicate@Example.test',
      }),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(userRepository.save)
      .not.toHaveBeenCalled();

    expect(staff.email).toBe('old@example.test');
  });

  it('should allow staff to retain their normalized email', async () => {
    const { service, staff, userRepository } = setup();

    userRepository.findOne
      .mockResolvedValueOnce(staff)
      .mockResolvedValueOnce(staff);

    const result = await service.updateStaff(
      'staff-1',
      {
        email: 'OLD@Example.test',
      },
    );

    expect(result.staff.email)
      .toBe('old@example.test');

    expect(userRepository.save)
      .toHaveBeenCalledTimes(1);
  });

  it.each([null, '   '])(
    'should reject invalid email input %s',
    async (email) => {
      const { service, staff, userRepository } = setup();

      userRepository.findOne.mockResolvedValue(staff);

      await expect(
        service.updateStaff('staff-1', {
          email: email as unknown as string,
        }),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(userRepository.save)
        .not.toHaveBeenCalled();
    },
  );
});

