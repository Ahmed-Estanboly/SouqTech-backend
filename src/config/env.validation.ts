export interface EnvConfig {
  MONGODB_URI: string;
  JWT_SECRET: string;
  PORT: number;
  CORS_ORIGINS?: string;
  NODE_ENV?: string;
}

export function validateEnv(config: Record<string, unknown>): EnvConfig {
  const required = ['MONGODB_URI', 'JWT_SECRET'] as const;
  for (const key of required) {
    if (typeof config[key] !== 'string' || !config[key]) {
      throw new Error(`Missing required environment variable: ${key}`);
    }
  }

  if ((config.JWT_SECRET as string).length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters long');
  }

  const port = Number(config.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }

  return {
    MONGODB_URI: config.MONGODB_URI as string,
    JWT_SECRET: config.JWT_SECRET as string,
    PORT: port,
    CORS_ORIGINS: config.CORS_ORIGINS as string | undefined,
    NODE_ENV: config.NODE_ENV as string | undefined,
  };
}
