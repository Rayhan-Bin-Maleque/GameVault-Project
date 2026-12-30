
import 'reflect-metadata';

import { describe, expect, it, vi } from 'vitest';

import {
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { In, type Repository } from 'typeorm';

import { AdminService } from './admin.service.js';

import {
  UserRole,
  type User,
} from '../users/entities/user.entity.js';

import type { Category } from '../categories/entities/category.entity.js';

describe('AdminService', () => {
  function setup() {
    const userRepository = {
      count: vi.fn(),
      find: vi.fn(),
      findOne: vi.fn(),
      save: vi.fn((user: User) => Promise.resolve(user)),
    };

    const categoryRepository = {
      count: vi.fn(),
    };

    const service = new AdminService(
      userRepository as unknown as Repository<User>,
      categoryRepository as unknown as Repository<Category>,
    );

    return {
      service,
      userRepository,
      categoryRepository,
    };
  }

  function createStaff(
    role: UserRole = UserRole.SUPPORT,
    isActive = true,
  ) {
    return {
      id: 'staff-1',
      fullName: 'Test Staff',
      email: 'staff@example.test',
      password: 'mock-password-hash',
      role,
      isActive,
      createdAt: new Date('2026-12-20T10:00:00Z'),
      updatedAt: new Date('2026-12-21T10:00:00Z'),
    };
  }

  const staffRoles = In([
    UserRole.PUBLISHER,
    UserRole.SUPPORT,
  ]);

  const safeStaffFields = {
    id: true,
    fullName: true,
    email: true,
    role: true,
    isActive: true,
    createdAt: true,
    updatedAt: true,
  };

  // 1. Admin Dashboard

  it('should return correct dashboard statistics', async () => {
    const {
      service,
      userRepository,
      categoryRepository,
    } = setup();

    userRepository.count
      .mockResolvedValueOnce(8)
      .mockResolvedValueOnce(4)
      .mockResolvedValueOnce(2)
      .mockResolvedValueOnce(1)
      .mockResolvedValueOnce(1)
      .mockResolvedValueOnce(6)
      .mockResolvedValueOnce(2);

    categoryRepository.count.mockResolvedValue(3);

    const result = await service.getDashboardStats();

    expect(result).toEqual({
      totalUsers: 8,
      totalCustomers: 4,
      totalPublishers: 2,
      totalSupportAgents: 1,
      totalAdmins: 1,
      activeUsers: 6,
      inactiveUsers: 2,
      totalCategories: 3,
    });

    expect(userRepository.count.mock.calls).toEqual([
      [],
      [{ where: { role: UserRole.CUSTOMER } }],
      [{ where: { role: UserRole.PUBLISHER } }],
      [{ where: { role: UserRole.SUPPORT } }],
      [{ where: { role: UserRole.ADMIN } }],
      [{ where: { isActive: true } }],
      [{ where: { isActive: false } }],
    ]);

    expect(categoryRepository.count)
      .toHaveBeenCalledTimes(1);
  });

  // 2. Staff List

  it('should retrieve only Publisher and Support staff', async () => {
    const { service, userRepository } = setup();

    const staff = [
      {
        id: 'publisher-1',
        fullName: 'Test Publisher',
        role: UserRole.PUBLISHER,
        isActive: true,
      },
      {
        id: 'support-1',
        fullName: 'Test Support',
        role: UserRole.SUPPORT,
        isActive: true,
      },
    ];

    userRepository.find.mockResolvedValue(staff);

    const result = await service.getAllStaff();

    expect(result).toEqual({
      message: 'Staff retrieved successfully',
      totalStaff: 2,
      staff,
    });

    expect(userRepository.find).toHaveBeenCalledWith({
      where: {
        role: staffRoles,
      },
      select: safeStaffFields,
      order: {
        createdAt: 'DESC',
      },
    });
  });

  it('should return an empty list when no staff exists', async () => {
    const { service, userRepository } = setup();

    userRepository.find.mockResolvedValue([]);

    const result = await service.getAllStaff();

    expect(result.totalStaff).toBe(0);
    expect(result.staff).toEqual([]);
  });

  // 3. Staff Details

  it('should retrieve a staff member using safe fields', async () => {
    const { service, userRepository } = setup();

    const staff = {
      id: 'staff-1',
      fullName: 'Test Staff',
      email: 'staff@example.test',
      role: UserRole.SUPPORT,
      isActive: true,
    };

    userRepository.findOne.mockResolvedValue(staff);

    const result = await service.getStaffById('staff-1');

    expect(result.staff).toEqual(staff);

    expect(userRepository.findOne).toHaveBeenCalledWith({
      where: {
        id: 'staff-1',
        role: staffRoles,
      },
      select: safeStaffFields,
    });

    expect(result.staff).not.toHaveProperty('password');
  });

  it('should reject a missing or non-staff member', async () => {
    const { service, userRepository } = setup();

    userRepository.findOne.mockResolvedValue(null);

    await expect(
      service.getStaffById('missing-id'),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(userRepository.findOne).toHaveBeenCalledWith({
      where: {
        id: 'missing-id',
        role: staffRoles,
      },
      select: safeStaffFields,
    });
  });

  // 4. Staff Information Update

  it('should update staff name and email without exposing password', async () => {
    const { service, userRepository } = setup();

    const staff = createStaff();

    userRepository.findOne
      .mockResolvedValueOnce(staff)
      .mockResolvedValueOnce(null);

    const result = await service.updateStaff('staff-1', {
      fullName: 'Updated Staff',
      email: 'updated@example.test',
    });

    expect(result.staff.fullName).toBe('Updated Staff');
    expect(result.staff.email).toBe('updated@example.test');

    expect(result.staff).not.toHaveProperty('password');

    expect(userRepository.findOne).toHaveBeenNthCalledWith(
      1,
      {
        where: {
          id: 'staff-1',
          role: staffRoles,
        },
      },
    );

    expect(userRepository.findOne).toHaveBeenNthCalledWith(
      2,
      {
        where: {
          email: 'updated@example.test',
        },
      },
    );

    expect(userRepository.save).toHaveBeenCalledTimes(1);
  });

  it('should update staff name without checking an unchanged email', async () => {
    const { service, userRepository } = setup();

    const staff = createStaff();

    userRepository.findOne.mockResolvedValue(staff);

    const result = await service.updateStaff('staff-1', {
      fullName: 'New Name',
    });

    expect(result.staff.fullName).toBe('New Name');
    expect(result.staff.email).toBe('staff@example.test');

    expect(userRepository.findOne).toHaveBeenCalledTimes(1);
    expect(userRepository.save).toHaveBeenCalledTimes(1);
  });

  it('should reject an email already used by another user', async () => {
    const { service, userRepository } = setup();

    const staff = createStaff();

    userRepository.findOne
      .mockResolvedValueOnce(staff)
      .mockResolvedValueOnce({
        id: 'another-user',
        email: 'duplicate@example.test',
      });

    await expect(
      service.updateStaff('staff-1', {
        email: 'duplicate@example.test',
      }),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(userRepository.save).not.toHaveBeenCalled();
  });

  it('should allow staff to retain their existing email', async () => {
    const { service, userRepository } = setup();

    const staff = createStaff();

    userRepository.findOne
      .mockResolvedValueOnce(staff)
      .mockResolvedValueOnce({
        id: 'staff-1',
        email: 'staff@example.test',
      });

    const result = await service.updateStaff('staff-1', {
      email: 'staff@example.test',
    });

    expect(result.staff.email).toBe('staff@example.test');

    expect(userRepository.save).toHaveBeenCalledTimes(1);
  });

  it('should reject updating a missing or non-staff member', async () => {
    const { service, userRepository } = setup();

    userRepository.findOne.mockResolvedValue(null);

    await expect(
      service.updateStaff('missing-id', {
        fullName: 'New Name',
      }),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(userRepository.findOne).toHaveBeenCalledWith({
      where: {
        id: 'missing-id',
        role: staffRoles,
      },
    });

    expect(userRepository.save).not.toHaveBeenCalled();
  });

  // 5. Staff Account Status

  it.each([true, false])(
    'should update staff active status to %s',
    async (isActive) => {
      const { service, userRepository } = setup();

      const staff = createStaff(
        UserRole.SUPPORT,
        !isActive,
      );

      userRepository.findOne.mockResolvedValue(staff);

      const result = await service.updateStaffStatus(
        'staff-1',
        isActive,
      );

      expect(result.staff.isActive).toBe(isActive);
      expect(result.staff).not.toHaveProperty('password');

      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: {
          id: 'staff-1',
          role: staffRoles,
        },
      });

      expect(userRepository.save).toHaveBeenCalledTimes(1);
    },
  );

  it('should keep staff inactive after repeated deactivation requests', async () => {
    const { service, userRepository } = setup();

    const staff = createStaff(UserRole.SUPPORT, true);

    userRepository.findOne.mockResolvedValue(staff);

    const firstResult = await service.updateStaffStatus(
      'staff-1',
      false,
    );

    expect(firstResult.staff.isActive).toBe(false);

    const secondResult = await service.updateStaffStatus(
      'staff-1',
      false,
    );

    expect(secondResult.staff.isActive).toBe(false);
    expect(userRepository.save).toHaveBeenCalledTimes(2);
  });

  it('should reject status changes for missing or non-staff users', async () => {
    const { service, userRepository } = setup();

    userRepository.findOne.mockResolvedValue(null);

    await expect(
      service.updateStaffStatus('missing-id', false),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(userRepository.findOne).toHaveBeenCalledWith({
      where: {
        id: 'missing-id',
        role: staffRoles,
      },
    });

    expect(userRepository.save).not.toHaveBeenCalled();
  });
});
