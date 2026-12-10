export interface AlertItem {
  id: string;
  date: string;
  title: string;
  severity: 'low' | 'medium' | 'high';
  category: string;
  message: string;
}

export const ALERT_TITLES = {
  HIGH: 'Przymrozki nocne',
  MEDIUM: 'Silny wiatr',
} as const;

export const ALERTS_API_ERROR = 'Alerts service unavailable';

function defaultAlerts(date: string): AlertItem[] {
  return [
    {
      id: 'alert-001',
      date,
      title: ALERT_TITLES.HIGH,
      severity: 'high',
      category: 'Weather',
      message: 'Spadek temperatury poniżej -3°C w godzinach nocnych.',
    },
    {
      id: 'alert-002',
      date,
      title: ALERT_TITLES.MEDIUM,
      severity: 'medium',
      category: 'Weather',
      message: 'Porywy wiatru do 75 km/h.',
    },
  ];
}

/** Successful alerts response; today's alerts default to one high and one medium alert. */
export function createMockedAlertsResponse(
  date: string,
  alerts: AlertItem[] = defaultAlerts(date),
) {
  return {
    success: true,
    data: {
      seed: date,
      today: { date, alerts },
      upcoming: { date, alerts: [] },
      history: [],
      celebrationEvents: [],
    },
  };
}

/** Failed alerts response, in the app's error format. */
export function createAlertsErrorResponse(message: string = ALERTS_API_ERROR) {
  return { success: false, error: message };
}
