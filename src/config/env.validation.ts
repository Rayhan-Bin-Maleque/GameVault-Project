import Joi from 'joi';

export const envValidationSchema = Joi.object({
  // PostgreSQL configuration
  DB_HOST: Joi.string().trim().required(),

  DB_PORT: Joi.number().port().default(5432),

  DB_USERNAME: Joi.string().trim().required(),

  DB_PASSWORD: Joi.string().required(),

  DB_DATABASE: Joi.string().trim().required(),

  // JWT configuration
  JWT_SECRET: Joi.string().min(32).required(),

  JWT_EXPIRES_IN: Joi.string()
    .pattern(/^[1-9]\d*(s|m|h|d)$/)
    .default('1h'),

  // Application configuration
  PORT: Joi.number().port().default(3000),
});
