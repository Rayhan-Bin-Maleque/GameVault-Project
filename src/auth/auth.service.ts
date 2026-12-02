
import {
  UnauthorizedException,
  Injectable,
} from '@nestjs/common';

import { UsersService } from '../users/users.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { CreateUserDto } from '../users/dto/create-user.dto.js';

import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { CreateStaffUserDto } from '../users/dto/create-staff-user.dto.js';
import { User } from '../users/entities/user.entity.js';

const BCRYPT_SALT_ROUNDS = 10;

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  // Register a new customer
  async registration(user: RegisterDto): Promise<string> {
    const hashPass = await bcrypt.hash(
      user.password,
      BCRYPT_SALT_ROUNDS,
    );

    const createUserDto: CreateUserDto = {
      fullName: user.fullName.trim(),
      email: user.email.trim().toLowerCase(),
      password: hashPass,
    };

    await this.usersService.create(createUserDto);

    return 'User registered successfully';
  }

  // Authenticate user and generate JWT
  async login(login: LoginDto): Promise<string> {
    const email = login.email.trim().toLowerCase();

    const user = await this.usersService.findByEmail(email);

    // Use the same message for unknown email and incorrect password
    if (!user) {
      throw new UnauthorizedException(
        'Invalid email or password',
      );
    }

    const matchPass = await bcrypt.compare(
      login.password,
      user.password,
    );

    if (!matchPass || !user.isActive) {
      throw new UnauthorizedException(
        'Invalid email or password',
      );
    }

    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    return this.jwtService.sign(payload);
  }

  // Create Publisher or Support staff account (Admin only)
  async createStaffUser(
    user: CreateStaffUserDto,
  ): Promise<Partial<User>> {
    const hashPass = await bcrypt.hash(
      user.password,
      BCRYPT_SALT_ROUNDS,
    );

    const staffUser = await this.usersService.createStaffUser({
      fullName: user.fullName.trim(),
      email: user.email.trim().toLowerCase(),
      password: hashPass,
      role: user.role,
    });

    const { password: _password, ...result } = staffUser;

    return result;
  }
}
