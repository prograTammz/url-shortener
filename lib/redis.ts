import "server-only";
import Redis from "ioredis";

const {
  REDIS_HOST = "127.0.0.1",
  REDIS_PORT = "6379",
  REDIS_PASSWORD = "",
  REDIS_DB = "0",
} = process.env;

export const redis = new Redis({
  host: REDIS_HOST,
  port: parseInt(REDIS_PORT, 10),
  password: REDIS_PASSWORD || undefined,
  db: parseInt(REDIS_DB, 10),
});
