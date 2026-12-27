import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  AUTH_SECRET: z.string().min(1),
  APP_URL: z.string().url(),
  DEFAULT_TIMEZONE: z.string().min(1).default("Europe/Berlin"),
});

export type AppEnv = {
  databaseUrl: string;
  authSecret: string;
  appUrl: string;
  defaultTimezone: string;
};

export function parseEnv(
  source: Record<string, string | undefined> = process.env,
): AppEnv {
  const parsed = envSchema.parse(source);
  return {
    databaseUrl: parsed.DATABASE_URL,
    authSecret: parsed.AUTH_SECRET,
    appUrl: parsed.APP_URL,
    defaultTimezone: parsed.DEFAULT_TIMEZONE,
  };
}

export function getEnv(): AppEnv {
  return parseEnv(process.env);
}
