import { describe, expect, it } from 'vitest';
import { envValidationSchema } from '../src/config/env.validation.js';

describe('Environment Configuration Validation', () => {
  const validEnvironment = {
    DB_HOST: 'localhost',
    DB_PORT: 5432,
    DB_USERNAME: 'postgres',
    DB_PASSWORD: 'test-password',
    DB_DATABASE: 'gamevault_db',
    JWT_SECRET: 'this-is-a-secure-test-secret-123456',
    JWT_EXPIRES_IN: '1h',
    PORT: 3000,
  };

  it('should accept valid environment variables', () => {
    const { error } = envValidationSchema.validate(validEnvironment);

    expect(error).toBeUndefined();
  });

  it('should reject missing database host', () => {
    const invalidEnvironment = {
      ...validEnvironment,
      DB_HOST: undefined,
    };

    const { error } = envValidationSchema.validate(invalidEnvironment);

    expect(error).toBeDefined();
  });

  it('should reject weak JWT secrets', () => {
    const { error } = envValidationSchema.validate({
      ...validEnvironment,
      JWT_SECRET: 'short-secret',
    });

    expect(error).toBeDefined();
  });

  it('should reject invalid JWT expiration formats', () => {
    const { error } = envValidationSchema.validate({
      ...validEnvironment,
      JWT_EXPIRES_IN: 'invalid',
    });

    expect(error).toBeDefined();
  });

  it('should reject invalid database ports', () => {
    const { error } = envValidationSchema.validate({
      ...validEnvironment,
      DB_PORT: 70000,
    });

    expect(error).toBeDefined();
  });

  it('should apply default database port', () => {
    const environment = {
      ...validEnvironment,
      DB_PORT: undefined,
    };

    const { error, value } = envValidationSchema.validate(environment);

    expect(error).toBeUndefined();
    expect(value.DB_PORT).toBe(5432);
  });

  it('should apply default JWT expiration', () => {
    const environment = {
      ...validEnvironment,
      JWT_EXPIRES_IN: undefined,
    };

    const { error, value } = envValidationSchema.validate(environment);

    expect(error).toBeUndefined();
    expect(value.JWT_EXPIRES_IN).toBe('1h');
  });
});
