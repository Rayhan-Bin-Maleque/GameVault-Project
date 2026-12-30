import { Transform } from 'class-transformer';

import {
  IsEmail,
  IsString,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateStaffDto {
  @ApiPropertyOptional({
    description: 'Updated full name of the staff member.',
    example: 'GameVault Support Team',
    minLength: 2,
    maxLength: 120,
  })
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim()
      : value,
  )
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  fullName?: string;

  @ApiPropertyOptional({
    description: 'Updated email address of the staff member.',
    example: 'support@example.com',
    maxLength: 150,
  })
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim().toLowerCase()
      : value,
  )
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @IsEmail()
  @MaxLength(150)
  email?: string;
}