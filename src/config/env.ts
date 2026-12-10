import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';

const environment = process.env.ENV || process.env.npm_config_ENV || 'development';
const allowedEnvironments = ['development', 'production'] as const;

if (!allowedEnvironments.some((allowed) => allowed === environment)) {
  throw new Error(`Invalid ENV: "${environment}". Use one of: ${allowedEnvironments.join(' | ')}`);
}

const envFile = path.resolve(__dirname, '../env', `${environment}.env`);
const { error } = dotenv.config({ path: envFile });

if (error) {
  throw new Error(`Unable to load environment file: ${envFile}`, { cause: error });
}

const httpUrl = z
  .string()
  .url()
  .refine((value) => /^https?:\/\//i.test(value), {
    message: 'Must be an HTTP or HTTPS URL',
  });

const result = z
  .object({
    BASE_URL: httpUrl,
    API_URL: httpUrl,
    USER_EMAIL: z.string().email(),
    USER_PASSWORD: z.string().min(1),
  })
  .safeParse(process.env);

if (!result.success) {
  const issues = result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
  throw new Error(`Invalid configuration for ${environment}: ${issues.join('; ')}`);
}

const apiUrl = new URL(result.data.API_URL);
if (!apiUrl.pathname.endsWith('/')) {
  apiUrl.pathname += '/';
}

export const env = {
  NAME: environment,
  BASE_URL: result.data.BASE_URL,
  API_URL: apiUrl.toString(),
  IS_CI: Boolean(process.env.CI),
  USER: { email: result.data.USER_EMAIL, password: result.data.USER_PASSWORD },
};
