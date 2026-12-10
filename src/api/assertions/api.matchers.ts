import type { HttpStatusCode } from '@api/constants/http-status';
import { type APIResponse, type MatcherReturnType, expect as baseExpect } from '@playwright/test';

type ExpectedBody = Record<string, unknown>;

interface MatchContext {
  matcherName: string;
  isNot: boolean;
  response: APIResponse;
  expectedStatus: HttpStatusCode;
  expectedBody: ExpectedBody;
}

async function parseBody(response: APIResponse): Promise<unknown> {
  const rawBody = await response.text();
  try {
    return JSON.parse(rawBody);
  } catch {
    return rawBody;
  }
}

function evaluateResponse(
  actualStatus: number,
  actualBody: unknown,
  expectedStatus: HttpStatusCode,
  expectedBody: ExpectedBody,
): { pass: boolean; failureReason?: string } {
  try {
    baseExpect(actualStatus, 'HTTP status').toBe(expectedStatus);
    baseExpect(actualBody, 'response body').toMatchObject(expectedBody);
    return { pass: true };
  } catch (error) {
    return {
      pass: false,
      failureReason: error instanceof Error ? error.message : String(error),
    };
  }
}

function formatMessage(params: {
  url: string;
  actualStatus: number;
  actualBody: unknown;
  isNot: boolean;
  failureReason?: string;
}): string {
  const header = `${params.url} -> ${params.actualStatus}`;
  const formattedBody = JSON.stringify(params.actualBody, null, 2);

  if (params.isNot) {
    return `${header}\nExpected response not to match, but it did:\n${formattedBody}`;
  }

  return `${header}\n${params.failureReason}\n\nFull body:\n${formattedBody}`;
}

async function matchResponse({
  matcherName,
  isNot,
  response,
  expectedStatus,
  expectedBody,
}: MatchContext): Promise<MatcherReturnType> {
  const actualStatus = response.status();
  const actualBody = await parseBody(response);
  const { pass, failureReason } = evaluateResponse(
    actualStatus,
    actualBody,
    expectedStatus,
    expectedBody,
  );

  return {
    name: matcherName,
    pass,
    expected: { status: expectedStatus, body: expectedBody },
    actual: { status: actualStatus, body: actualBody },
    message: () =>
      formatMessage({
        url: response.url(),
        actualStatus,
        actualBody,
        isNot,
        failureReason,
      }),
  };
}

export const expect = baseExpect.extend({
  async toBeApiSuccess(
    response: APIResponse,
    expectedStatus: HttpStatusCode,
    expectedBody: ExpectedBody = {},
  ) {
    return matchResponse({
      matcherName: 'toBeApiSuccess',
      isNot: this.isNot,
      response,
      expectedStatus,
      expectedBody: { success: true, ...expectedBody },
    });
  },

  async toBeApiError(
    response: APIResponse,
    expectedStatus: HttpStatusCode,
    expectedError: string | RegExp,
  ) {
    const error =
      typeof expectedError === 'string' ? expectedError : baseExpect.stringMatching(expectedError);

    return matchResponse({
      matcherName: 'toBeApiError',
      isNot: this.isNot,
      response,
      expectedStatus,
      expectedBody: { success: false, error },
    });
  },
});
