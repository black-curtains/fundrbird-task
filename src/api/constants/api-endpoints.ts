import { env } from '@config/env';

const API_BASE_PATH = new URL(env.API_URL).pathname.replace(/\/$/, '');

export const ApiEndpoints = {
  ALERTS: 'alerts',
  FEATURE_FLAGS: 'feature-flags',
} as const;

export const apiPath = (endpoint: string): string => `${API_BASE_PATH}/${endpoint}`;
