# Rolnopol — Playwright Test Automation Framework

A TypeScript + Playwright framework for [Rolnopol](https://github.com/jaktestowac/rolnopol), built for the Fundrbird **Senior Automation Tester** recruitment task. One Playwright project covers UI journeys, API tests, frontend integration tests on mocked responses, and an accessibility check.

**20 tests:** 12 UI (7 authentication, 5 profile management) · 4 API (2 authentication, 2 money transfers) · 3 integration (mocked API) · 1 accessibility. One UI test documents a real application bug as an expected failure — see [Known application issues](#known-application-issues).

---

## Contents

1. [Quick start](#quick-start)
2. [Running tests](#running-tests) — all tests, by environment, by group (tags), by layer, by browser
3. [How the task requirements are met](#how-the-task-requirements-are-met)
4. [Technologies and architectural decisions](#technologies-and-architectural-decisions)
5. [Project structure](#project-structure)
6. [Test coverage](#test-coverage)
7. [Test data management](#test-data-management)
8. [Reports, CI and quality checks](#reports-ci-and-quality-checks)
9. [Known application issues](#known-application-issues)
10. [Assumptions and limitations](#assumptions-and-limitations)
11. [Use of AI](#use-of-ai)

---

## Quick start

**Requirements:** Node.js 22+, npm, Git.

**1. Start the application** (skip if Rolnopol already runs on `http://localhost:3000`):

```bash
git clone https://github.com/jaktestowac/rolnopol.git
cd rolnopol
npm ci
npm start
# check it is up:
curl --fail http://localhost:3000/api/v1/healthcheck
```

**2. Install and run the tests** in a second terminal:

```bash
git clone https://github.com/black-curtains/fundrbird-task.git
cd fundrbird-task
npm ci
npx playwright install chromium
npm test
```

**3. Open the report:**

```bash
npm run report            # Playwright HTML report
```

Or run the tests and get an Allure report in one step:

```bash
npm run test:allure       # run tests, then generate allure-report/
npm run allure:open       # open it in the browser
```

---

## Running tests

### All tests

| Command | What runs |
| --- | --- |
| `npm test` | Default suite: all browser tests on **Chromium** + all **API** tests (20 tests). |
| `npm run test:all-browsers` | Every project: Chromium, Chrome, Firefox, Edge, WebKit, mobile `Device`, and API. |
| `npm test -- --list` | List the tests without running them. |
| `npm run test:allure` | Same suite as `npm test`, then generates the Allure report in `allure-report/` when the run finishes (also when tests fail). |

### By environment

The environment is chosen with the `ENV` variable. It loads `src/env/<ENV>.env`; the default is `development`.

| Environment | Command | Config file |
| --- | --- | --- |
| development (default) | `npm test` or `ENV=development npm test` | `src/env/development.env` |
| production | `ENV=production npm test` | `src/env/production.env` |

`ENV` combines with every other command:

```bash
ENV=production npm run test:smoke
ENV=production npm run test:api
```

Any value from the file can be overridden for one run; shell variables win over the file:

```bash
ENV=development BASE_URL=http://localhost:3000 API_URL=http://localhost:3000/api/v1 npm test
```

Windows PowerShell:

```powershell
$env:ENV = "production"; npm test
```

Each env file defines:

| Variable | Used for |
| --- | --- |
| `BASE_URL` | Browser navigation. |
| `API_URL` | API tests and API-based test setup/cleanup. |
| `USER_EMAIL`, `USER_PASSWORD` | The existing account used by login tests (`existingUser`). |
| `DEMO_USER_*`, `QA_USER_*`, `DEVELOPER_USER_*`, `ALT_USER_1_*`, `ALT_USER_2_*`, `EMPTY_USER_*` | Rolnopol's other demo accounts, available for future tests. |

`src/config/env.ts` validates the configuration before any test starts. An unknown `ENV`, a missing file, an invalid URL or a missing `USER_EMAIL`/`USER_PASSWORD` stops the run with a clear message, e.g. `Invalid ENV: "prod". Use one of: development | production`.

### By group (tags)

Every test is tagged. Tags are defined once in [`src/config/tags.ts`](src/config/tags.ts) and attached with Playwright's `tag` option, so they also appear as filters in the HTML report.

| Tag | Tests | Meaning |
| --- | --- | --- |
| `@smoke` | 5 | Critical paths: money transfer between users, UI register-and-login, anonymous redirect to login, editing the profile, login-page accessibility. The quickest "is the app healthy?" check. |
| `@ui` | 12 | Browser user journeys. |
| `@api` | 4 | REST API tests. |
| `@integration` | 3 | Real frontend with mocked API responses. |
| `@a11y` | 1 | Accessibility scan. |
| `@known-issue` | 1 | Documents an open application bug (expected failure). |

Layer tags (`@ui`, `@api`, `@integration`, `@a11y`) are set on `test.describe`, so every test in the file inherits them. `@smoke` and `@known-issue` are set on individual tests.

```bash
npm run test:smoke                                        # @smoke only
npx playwright test --project=Chromium --project=API --grep @smoke
npx playwright test --project=API --grep @api
npx playwright test --project=Chromium --grep "@ui.*@smoke|@smoke.*@ui"   # UI tests that are also smoke
npx playwright test --project=Chromium --project=API --grep-invert @known-issue   # everything except known bugs
ENV=production npm run test:smoke                         # smoke tests against production
```

### By layer or file

| Command | What runs |
| --- | --- |
| `npm run test:ui` | UI tests (`tests/ui`) on Chromium. |
| `npm run test:api` | API tests (`tests/api`). |
| `npm run test:integration` | Mocked integration tests (`tests/integration`) on Chromium. |
| `npm run test:a11y` | Accessibility tests (`tests/accessibility`) on Chromium. |

```bash
npx playwright test tests/ui/auth/auth.spec.ts --project=Chromium   # one file
npx playwright test --project=API --grep "incorrect password"         # one test by name
```

### By browser

```bash
npx playwright install firefox webkit
npx playwright test --project=Firefox
npx playwright test --project=WebKit
npx playwright test --project=Device      # Pixel 4a (5G) emulation
```

`Chrome` and `Edge` use the installed branded browsers (`npx playwright install chrome msedge`).

### Debugging

| Command | Purpose |
| --- | --- |
| `npm run test:headed` | Run Chromium tests in a visible browser. |
| `npm run test:debug` | Playwright UI mode: step through tests, inspect locators, watch mode. |
| `npx playwright show-trace <trace.zip>` | Open a trace saved from a failed test. |

---

## How the task requirements are met

| Task requirement | Where / how |
| --- | --- |
| **Framework built from scratch on Playwright** | Playwright Test with TypeScript; see [`playwright.config.ts`](playwright.config.ts). |
| Readable project structure | Code split into `src/` (framework) and `tests/` (scenarios); tests grouped by layer, then feature (`tests/ui/auth/`, `tests/ui/profile/`, `tests/api/auth/`, `tests/api/finance/`). |
| Abstraction layer (Page Object Model) | [`src/pages/`](src/pages): `BasePage` + one class per page. On the API side: a client per resource in [`src/api/clients/`](src/api/clients), plus reusable steps and expected responses in [`src/api/helpers/`](src/api/helpers). |
| Environment configuration | `ENV` selects `src/env/<ENV>.env`; [`src/config/env.ts`](src/config/env.ts) validates it with Zod and exposes typed settings. |
| Test data handling | [`src/data/factories/`](src/data/factories) for users and transfers, [`src/data/mocks/`](src/data/mocks) for mocked API payloads, [`src/data/providers/`](src/data/providers) (`UserProvider`) for creating test users through the API and cleaning them up. |
| Reporting | List reporter in the console, Playwright HTML report, and Allure report — with screenshots, videos, traces and accessibility results. |
| **At least 5 different tests** | 20 tests across UI, API, mocked integration and accessibility. |
| UI tests (key user paths) | Registration, login, session persistence and access control — [`tests/ui/auth/`](tests/ui/auth); editing the profile, changing the password and deleting the account — [`tests/ui/profile/`](tests/ui/profile). |
| API tests | Auth lifecycle (register → token → protected endpoints) and duplicate-email rejection — [`tests/api/auth/`](tests/api/auth). |
| Important business scenarios | Money transfers between farmers: the sender is debited and the recipient credited by the same amount; a transfer to yourself is rejected without moving money — [`tests/api/finance/`](tests/api/finance). |
| Frontend integration tests on mocks | Alerts page with the API mocked by `AlertsMocker`: rendering and filtering, the empty state, and the error message when the API fails — [`tests/integration/alerts/`](tests/integration/alerts). |
| Readable, maintainable tests with real assertions | Tests read as business steps (`await sendMoney(sender, recipient, 40.5)`); custom matchers `toBeApiSuccess` / `toBeApiError` check status and body together; expected responses and messages live in one place. |
| **Static analysis** | Biome linter (`npm run lint`). |
| Code formatting | Biome formatter (`npm run format`) — one tool instead of ESLint + Prettier. |
| TypeScript configuration | [`tsconfig.json`](tsconfig.json): `strict`, unused-code checks, path aliases (`@pages/*`, `@api/*`, …). |
| Dependency management | npm with `package-lock.json`; `npm ci` gives identical installs locally and in CI. |
| Env / config files | `src/env/*.env` + `src/config/env.ts`. |
| **Layer separation** | Tests → fixtures → page objects / API clients → config. Tests never contain selectors, URLs or raw HTTP calls. |
| Reusable components | `BasePage`, fixtures, API matchers, API steps (`getToken`, `sendMoney`), expected-response builders, `AlertsMocker`, factories, tags and constants. |
| Scalability | New page = one class; new API area = one client; new feature = one folder under each layer; projects pick up new specs automatically. |
| **Run scripts** | npm scripts for every suite — see [Running tests](#running-tests). |
| Local and CI-ready | Runs locally with `npm test`; the [GitHub Actions workflow](.github/workflows/playwright.yml) starts the app, runs checks and tests, and uploads the report. |
| **README** | This document. |
| ⭐ Parallel execution | `fullyParallel: true`; 4 workers locally, 2 in CI. Every test owns its data, so order never matters. |
| ⭐ Data mocking | `AlertsMocker` intercepts the alerts and feature-flags endpoints with `page.route()` and can return alerts, an empty list or a `500` error — states real data cannot produce on demand. Payloads are built in `src/data/mocks/`, endpoint paths come from `ApiEndpoints`. |
| ⭐ Test data management | Unique accounts per test with an exact starting balance, deleted afterwards; a shared read-only account from the env file for login tests. |

---

## Technologies and architectural decisions

| Choice | Why |
| --- | --- |
| **Playwright Test** | One runner for UI, API, network mocking, parallel execution, retries and reporting — no glue between separate tools. |
| **TypeScript (strict)** | Typed page objects, API payloads and config catch mistakes at compile time. Path aliases keep imports short and stable. |
| **Page Object Model** | Pages expose locators and actions; tests keep the assertions. A UI change is fixed in one class, not in every test. `BasePage` provides `open()`, the page `url` pattern and alert lookup. |
| **API client layer** | One client per API area (`AuthApiClient`, `FinancialApiClient`) on a shared request context. Clients return raw responses so tests can assert success and error paths alike. Payload/response types live in `src/api/models/`. |
| **API steps and expectations** | Multi-step actions used by many tests live in `src/api/helpers/*.steps.ts` (e.g. `loginAndGetToken`, `transferFunds`), exposed as fixtures (`getToken`, `sendMoney`). They run as one boxed `test.step`, so the report shows a readable step and a failure points at the test line. Expected response bodies are built in `*.expectations.ts`. |
| **Custom API matchers** | `expect(response).toBeApiSuccess(201, {...})` / `toBeApiError(409, message)` check status and body together and print the full response on failure. |
| **Playwright fixtures** | Inject page objects, API clients, steps, mockers and test users, and clean up after each test. Tests declare what they need instead of building it. Fixtures stay thin: user creation and cleanup live in `UserProvider`. |
| **Constants for messages, statuses, endpoints and tags** | `AuthErrors`, `FinancialErrors`, `HttpStatus`, `ApiEndpoints`, `Tag`: a backend wording change or a tag typo is fixed in one place (tags are type-checked). |
| **Allure Report 3** | Rich, filterable report with tags, environment info and history. Version 3 runs on Node only (no Java), and `allure run` generates the report automatically when tests finish. |
| **dotenv + Zod** | Environment files are simple to edit; Zod validation turns a misconfiguration into one clear startup error instead of random test failures. |
| **Biome** | Linting, import sorting and formatting in one fast tool. |
| **axe-core** | Industry-standard accessibility engine, integrated with Playwright. |
| **GitHub Actions** | Runs lint, typecheck and tests against a pinned app revision on every push and pull request. |

**Layering:** `tests/` → `src/fixtures/` → `src/pages/` and `src/api/` → `src/config/`. Each layer only depends on the layers below it.

---

## Project structure

```text
.github/workflows/playwright.yml      CI: lint, typecheck, start app, run tests, upload report
src/
  api/
    assertions/api.matchers.ts        toBeApiSuccess / toBeApiError custom matchers
    clients/                          HTTP clients: auth, financial; bearer.ts builds the auth header
    constants/                        HTTP statuses, endpoint paths, expected auth/finance messages
    helpers/
      auth.steps.ts                   loginAndGetToken (getToken fixture)
      auth.expectations.ts            Expected auth response bodies
      financial.steps.ts              transferFunds (sendMoney fixture), setExactBalance
      financial.expectations.ts       Expected finance response bodies
    mocks/alerts.mocker.ts            Mocks alerts (data, empty, error) and feature flags
    models/                           Request and response types
  config/
    env.ts                            Environment loading and validation
    tags.ts                           Test tags
  env/
    development.env                   Development settings and demo accounts
    production.env                    Production settings and demo accounts
  data/
    factories/user.factory.ts         User data only: existing (env) and new (unique) users
    providers/user.provider.ts        UserProvider: turns factory data into real accounts via the API, deletes them after
    factories/transfer.factory.ts     Transfer payloads
    mocks/                            Mocked alerts and feature-flags payloads
    payment-cards.ts                  Public test card for funding accounts
  fixtures/test.fixture.ts            Page objects, API clients, steps, mockers, users
  pages/                              BasePage, Login, Register, Profile, Alerts page objects
tests/
  ui/auth/                            UI: sign-up, login, access control
  ui/profile/                         UI: edit display name, change password, delete account
  api/auth/                           API: auth lifecycle and duplicate email
  api/finance/                        API: money transfers between users
  integration/alerts/                 Frontend with mocked API
  accessibility/                      axe accessibility scan
playwright.config.ts                  Projects, timeouts, workers, retries, reporters
tsconfig.json                         Strict TypeScript and path aliases
biome.json                            Lint and formatting rules
```

---

## Test coverage

| Layer | Scenario | Main assertions |
| --- | --- | --- |
| UI | Register, then log in `@smoke` | Redirect to login, then profile; profile shows the email and a logout button. |
| UI | Register without a display name `@known-issue` | Registration and login succeed; documented email fallback checked as an expected failure. |
| UI | Reject a too-short password | Validation error visible; user stays on registration. |
| UI | Reject an email that is already registered | "Already exists" error visible; user stays on registration. |
| UI | Stay logged in after reload | Profile still shows the same user after a page reload. |
| UI | Reject an incorrect password | "Invalid credentials" error; user stays on login. |
| UI | Anonymous visitor redirected from profile `@smoke` | Redirect to the login page. |
| UI | Edit the display name inline `@smoke` | New name shown in the header and the info card, and still there after a reload. |
| UI | Cancel an inline edit | Edit field closes; the old name stays, also after a reload. |
| UI | Change the password | Success message; after logging out the old password is rejected and the new one logs in. |
| UI | Password confirmation does not match | "Passwords do not match" error; the old password still works (checked through the API). |
| UI | Delete the account | Confirm button stays disabled until `DELETE` is typed; after deleting, the user leaves the profile and can no longer log in. |
| API | Full auth lifecycle | Register `201` → login `200` (token, no password in the response) → authorization and profile endpoints accept the token. |
| API | Duplicate email | `409` with the expected error. |
| API | Money transfer between users `@smoke` | Sender with exactly 100 ROL sends 40.50 → `200`; sender balance 59.50, recipient 40.50. |
| API | Transfer to yourself | `400` with the expected error; balance unchanged. |
| Integration | Alerts render and filter (mocked) | 2 mocked alerts shown; severity filter leaves 1; reset shows both. |
| Integration | No alerts (mocked empty response) | Empty-state texts for today, tomorrow and history; today's counter is 0; no alert cards. |
| Integration | Alerts API fails (mocked `500`) | Error notification shows the API's error message; no alert cards. |
| Accessibility | Login page axe scan `@smoke` | No **critical** WCAG 2.1 A/AA violations; full results attached to the report. |

---

## Test data management

| Fixture | Source | Used by |
| --- | --- | --- |
| `existingUser` | `USER_EMAIL` / `USER_PASSWORD` from the env file | Login, duplicate-email and wrong-password tests. The account already exists, so no setup is needed. |
| `newUser` | Unique `qa.<uuid>@rolnopol.test` per test (data only, from `UserFactory`) | Sign-up tests only — registration needs an email nobody owns yet. |
| `createUser({ balance, overrides })` | `UserProvider.create`: registers and logs in a unique user through the API, applies any `overrides` (e.g. a display name) and sets the balance to **exactly** `balance` (default 0). Returns a `TestUser` with its id, token and current credentials. | Finance tests, which need several logged-in users with known balances. Every user it creates is deleted after the test. |
| `signedInUser` | `createUser()`, then logs in through the UI and waits on the profile page | Profile tests: each starts signed in on its own fresh account, without going through the sign-up screen. |

**Factory vs provider.** `UserFactory` only builds data and never calls the app, so it is fast and deterministic. `UserProvider` takes that data and creates a real account through the API. Registration tests use the factory alone (the UI is what creates the account); every other test that needs an account gets it from the provider, so it does not depend on the sign-up screen.

- **Isolation:** every sign-up and finance test gets its own accounts, so tests can run in parallel in any order.
- **Exact balances:** Rolnopol can give a new user the leftover money of a deleted one (see [Known application issues](#known-application-issues)). `setExactBalance` tops the account up or spends it down, so a test that asks for 100 ROL always starts with 100 ROL.
- **Cleanup:** after each test, the `newUser` and `createUser` fixtures (through `UserProvider.deleteIfExists`) log in and delete every account they created (`DELETE /api/v1/users/profile`). An account that no longer exists (already deleted by the test) is skipped. Negative sign-up tests create nothing, so there is nothing to delete.
- **Cleanup uses current credentials, not the stored token:** logging in tells cleanly whether the account still exists (`401` means a test already deleted it), whereas Rolnopol answers a deleted account's token with a `500` (see [Known application issues](#known-application-issues)). A test that changes a user's password calls `user.useCredentials({ password })`, and cleanup logs in with the new one.
- **Shared account is read-only:** tests never change or delete the env account, and the cleanup code refuses to delete it as a safeguard.
- **Mock data:** mocked API payloads are built by functions in `src/data/mocks/`, so tests stay short and the data is deterministic.

---

## Reports, CI and quality checks

**Reports**

Every run writes results for all reporters. Allure results go to `allure-results/`; `npm run test:allure` wraps the run with the Allure CLI (`allure run`), which clears old results first, runs the tests, generates `allure-report/` when they finish, and keeps the test run's exit code, so failures still fail CI.

```bash
npm run test:allure                                   # run + generate Allure report
npm run test:allure -- --grep @smoke                  # any Playwright options can be appended
ENV=production npm run test:allure                    # works with environments too
npm run allure:open                                   # view the report
```

| Output | Where |
| --- | --- |
| Console | Playwright list reporter. |
| HTML report | `playwright-report/` — `npm run report`. Filter by tag, project or status. |
| Allure report | `allure-report/` — `npm run test:allure`, then `npm run allure:open`. Shows tags as labels, the environment (ENV, URLs) and run history. |
| Screenshots | On failure. |
| Video and trace | Kept for failed tests, under `test-results/`. |
| Accessibility results | `accessibility-scan-results` attachment in the report. |

**Quality checks**

```bash
npm run lint        # Biome lint + formatting check
npm run lint:fix    # auto-fix
npm run format      # format files
npm run typecheck   # TypeScript, no output
```

**Continuous integration** — the [workflow](.github/workflows/playwright.yml) runs on every push and pull request to `main`:

1. `npm ci`, then lint and typecheck.
2. Install Chromium.
3. Check out and start a pinned Rolnopol revision, wait for its health check.
4. Run `npm test` with `CI=true` (2 workers, 2 retries, `test.only` forbidden).
5. Upload the HTML report and generate + upload the Allure report (both kept 14 days), also when tests fail.

To test an already deployed app instead, set the repository variables `BASE_URL` and `API_URL`; the workflow then skips starting the app.

---

## Known application issues

Bugs in Rolnopol found while building the tests.

**1. Empty display name does not fall back to the email**

The registration form says that an empty display name falls back to the email. In the tested Rolnopol revision the profile shows **`User`** instead.

- **Reproduce:** register with an empty Display Name → log in → the profile name is `User`, expected the email.
- **In the suite:** the test runs registration and login normally and calls `test.fail()` only right before the final assertion, so any earlier failure is still reported as a real failure. When the bug is fixed, Playwright reports an unexpected pass — the signal to remove the marker. A green run therefore reports **20 passed**: Playwright counts the expected failure as passed and marks that test with ✘ in the list output.

**2. A new user inherits a deleted user's money**

Deleting an account removes the user but not their financial account, and the app reuses the freed user id. The next user to register gets that id and immediately has the deleted user's balance and transaction history.

- **Reproduce:** register a user, add income, delete the account, register a new user → the new user's balance is not 0.
- **In the suite:** `createUser({ balance })` sets the exact balance a test asks for, so finance tests are not affected.

**3. A deleted account's token is not revoked**

`DELETE /api/v1/users/profile` removes the user but leaves their session token in the token store. Requests made with that token then fail with `500 Internal server error` instead of `401`/`403`.

- **Reproduce:** register and log in a user, delete the account with its token, then call `GET /api/v1/authorization` with the same token → `500`.
- **In the suite:** cleanup never reuses stored tokens; it logs in with the current credentials and treats `401` as "already deleted".

---

## Assumptions and limitations

- The application must be started separately for local runs; CI starts it automatically.
- Tests target Rolnopol's API v1 (`/api/v1`). Other revisions or feature-flag settings may need updated expectations.
- `production.env` also points to `localhost`: it demonstrates environment switching, there is no separate deployed instance.
- The env files contain Rolnopol's **public demo accounts** from the app's own README, not real credentials.
- Sign-up tests create and delete accounts on the target, so use an environment where that is allowed.
- The accessibility test checks for critical violations on one page; it is not a full WCAG audit.
- Chromium and API projects are the verified default; other browser projects are configured but not part of the default run.
- Rolnopol rate-limits its API to 100 requests per 30 seconds per IP. One full run stays under it; if you start runs back to back and see `429 Too many requests`, wait 30 seconds.
- Finance tests are slower than the others (10–20 s each under parallel runs) because the app processes money operations one at a time; API requests therefore use a 30-second timeout.

---

## Use of AI

As the task requests, the framework was built with AI assistance: reviewing the application's routes and API contract, refactoring tests and page objects, designing the fixtures and test data approach, and writing documentation. Every suggestion was checked against the Rolnopol source and verified with linting, TypeScript checks and test runs against the local application. The bugs found along the way are documented as known issues rather than hidden in passing tests.
