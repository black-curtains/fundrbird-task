export type FeatureFlags = Record<string, boolean>;

const alertsPageFlags: FeatureFlags = {
  alertsEnabled: true,
  alertsSeverityFilterEnabled: true,
  celebrationEventsEnabled: false,
  alertsAiEnabled: false,
};

export function createMockedFeatureFlagsResponse(overrides: FeatureFlags = {}) {
  return {
    success: true,
    data: { flags: { ...alertsPageFlags, ...overrides } },
  };
}
