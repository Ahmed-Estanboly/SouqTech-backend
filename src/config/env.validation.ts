export interface EnvConfig {
  MONGODB_URI: string;
  JWT_SECRET: string;
  PORT: number;
  CORS_ORIGINS?: string;
}

export function validateEnv(config: Record<string, unknown>): EnvConfig {
  const required = ['MONGODB_URI', 'JWT_SECRET'] as const;
  for (const key of required) {
    if (typeof config[key] !== 'string' || !config[key]) {
      throw new Error(`Missing required environment variable: ${key}`);
    }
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
  };
}
