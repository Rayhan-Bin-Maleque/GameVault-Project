
import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

import { UsersService } from '../../users/users.service.js';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    const secret = configService.get<string>('JWT_SECRET');

    if (!secret || secret.length < 32) {
      throw new Error(
        'Invalid JWT_SECRET configuration.',
      );
    }

  super({
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  ignoreExpiration: false,
  secretOrKey: secret,
  algorithms: ['HS256'],
});
  }

  async validate(payload: { id: string }) {
    if (!payload?.id) {
      throw new UnauthorizedException(
        'Invalid authentication token',
      );
    }

    const user = await this.usersService.findOne(payload.id);

    if (!user) {
      throw new UnauthorizedException(
        'User account not found',
      );
    }

    if (!user.isActive) {
      throw new UnauthorizedException(
        'Your account has been deactivated',
      );
    }

    return {
      id: user.id,
      email: user.email,
      role: user.role,
    };
  }
}
