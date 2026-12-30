
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';

import {
  User,
  UserRole,
} from '../users/entities/user.entity.js';

import { Category } from '../categories/entities/category.entity.js';
import { UpdateStaffDto } from './dto/update-staff.dto.js';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  // Dashboard Statistics

  async getDashboardStats() {
    const totalUsers = await this.userRepository.count();

    const totalCustomers = await this.userRepository.count({
      where: { role: UserRole.CUSTOMER },
    });

    const totalPublishers = await this.userRepository.count({
      where: { role: UserRole.PUBLISHER },
    });

    const totalSupportAgents = await this.userRepository.count({
      where: { role: UserRole.SUPPORT },
    });

    const totalAdmins = await this.userRepository.count({
      where: { role: UserRole.ADMIN },
    });

    const activeUsers = await this.userRepository.count({
      where: { isActive: true },
    });

    const inactiveUsers = await this.userRepository.count({
      where: { isActive: false },
    });

    const totalCategories =
      await this.categoryRepository.count();

    return {
      totalUsers,
      totalCustomers,
      totalPublishers,
      totalSupportAgents,
      totalAdmins,
      activeUsers,
      inactiveUsers,
      totalCategories,
    };
  }

  // Retrieve All Staff

  async getAllStaff() {
    const staff = await this.userRepository.find({
      where: {
        role: In([
          UserRole.PUBLISHER,
          UserRole.SUPPORT,
        ]),
      },

      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },

      order: {
        createdAt: 'DESC',
      },
    });

    return {
      message: 'Staff retrieved successfully',
      totalStaff: staff.length,
      staff,
    };
  }

  // Retrieve Staff By ID

  async getStaffById(id: string) {
    const staff = await this.userRepository.findOne({
      where: {
        id,
        role: In([
          UserRole.PUBLISHER,
          UserRole.SUPPORT,
        ]),
      },

      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!staff) {
      throw new NotFoundException(
        'Staff member not found',
      );
    }

    return {
      message: 'Staff member retrieved successfully',
      staff,
    };
  }

  // Update Staff Information

  async updateStaff(
    id: string,
    staffData: UpdateStaffDto,
  ) {
    const staff = await this.userRepository.findOne({
      where: {
        id,
        role: In([
          UserRole.PUBLISHER,
          UserRole.SUPPORT,
        ]),
      },
    });

    if (!staff) {
      throw new NotFoundException(
        'Staff member not found',
      );
    }

    const updateData: UpdateStaffDto = {};

    // Normalize and validate the email address.

    if (staffData.email !== undefined) {
      if (typeof staffData.email !== 'string') {
        throw new BadRequestException(
          'A valid email address is required',
        );
      }

      const normalizedEmail = staffData.email
        .trim()
        .toLowerCase();

      if (!normalizedEmail) {
        throw new BadRequestException(
          'Email address cannot be empty',
        );
      }

      // Check whether the normalized email
      // is already used by another account.

      const existingUser =
        await this.userRepository.findOne({
          where: {
            email: normalizedEmail,
          },
        });

      if (existingUser && existingUser.id !== id) {
        throw new ConflictException(
          'Email address is already in use',
        );
      }

      updateData.email = normalizedEmail;
    }

    // Only permitted staff fields are updated.

    if (staffData.fullName !== undefined) {
      updateData.fullName = staffData.fullName;
    }

    Object.assign(staff, updateData);

    const updatedStaff =
      await this.userRepository.save(staff);

    // Remove password from the API response.

    const { password: _password, ...result } =
      updatedStaff;

    return {
      message: 'Staff updated successfully',
      staff: result,
    };
  }

  // Update Staff Account Status

  async updateStaffStatus(
    id: string,
    isActive: boolean,
  ) {
    const staff = await this.userRepository.findOne({
      where: {
        id,
        role: In([
          UserRole.PUBLISHER,
          UserRole.SUPPORT,
        ]),
      },
    });

    if (!staff) {
      throw new NotFoundException(
        'Staff member not found',
      );
    }

    staff.isActive = isActive;

    const updatedStaff =
      await this.userRepository.save(staff);

    return {
      message: isActive
        ? 'Staff account activated successfully'
        : 'Staff account deactivated successfully',

      staff: {
        id: updatedStaff.id,
        fullName: updatedStaff.fullName,
        email: updatedStaff.email,
        role: updatedStaff.role,
        isActive: updatedStaff.isActive,
        updatedAt: updatedStaff.updatedAt,
      },
    };
  }
}
