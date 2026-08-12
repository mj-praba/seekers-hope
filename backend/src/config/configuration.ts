export interface AppConfig {
  port: number;
  environment: string;
  secretKey: string;
  corsOrigins: string[];
  database: {
    host: string;
    port: number;
    username: string;
    password: string;
    database: string;
  };
  redisUrl: string;
}

export default (): AppConfig => ({
  port: parseInt(process.env.PORT ?? "8000", 10),
  environment: process.env.ENVIRONMENT ?? "local",
  secretKey: process.env.SECRET_KEY ?? "change-me-in-real-envs",
  corsOrigins: (process.env.BACKEND_CORS_ORIGINS ?? "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  database: {
    host: process.env.POSTGRES_SERVER ?? "localhost",
    port: parseInt(process.env.POSTGRES_PORT ?? "5432", 10),
    username: process.env.POSTGRES_USER ?? "seekers_hope",
    password: process.env.POSTGRES_PASSWORD ?? "seekers_hope",
    database: process.env.POSTGRES_DB ?? "seekers_hope",
  },
  redisUrl: process.env.REDIS_URL ?? "redis://localhost:6379/0",
});
