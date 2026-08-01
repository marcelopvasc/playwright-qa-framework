# Playwright QA Framework — UI + API

A small, well-structured Playwright + TypeScript test framework built for the
Limestone Digital AQA test task. One UI test (saucedemo) and one API test
(jsonplaceholder), plus a Postman collection and a SQL query.

## Stack & patterns

- **Playwright + TypeScript**, ESM.
- **Page Object Model** — locators are inline `private get` accessors inside page
  objects; tests contain behaviour only, never selectors.
- **Fixtures as dependency injection** — page objects and the API client are
  injected per-test; tests declare only what they use and `new` nothing.
- **Test-data factory / builder** — `TestData` mints users and products with
  overridable defaults, keeping literals out of specs.
- **Shared auth (storageState)** — a `setup` project logs in once; UI tests
  start already authenticated.
- **Project matrix + parallel** — `setup` → `ui` / `api` projects, fully parallel.
- **Response-schema validation** — Zod contracts for the API responses.
- **Allure reporting** and a **GitHub Actions** workflow.
- **AI code-review skill (artifact analysis) — _simulated_** — a static analyzer
  (`npm run code:review`) that reviews the automation artifacts against the
  framework's conventions (no xpath/css, no sleeps, inline semantic locators,
  tests hold behaviour only, POM followed). Runs in CI as the "AI artifact
  analysis" stage. **This is a deliberate simulation of an AI skill, not a real
  LLM-backed one** — see the note below.

## Install

```bash
npm install
npx playwright install --with-deps chromium
```

## Run

```bash
npm test                 # full suite (setup + ui + api), parallel
npm run test:ui          # UI project only
npm run test:api         # API project only
npm run test:smoke       # @smoke-tagged tests
npm test -- -g "posts belong to that user"   # a single test by title
```

## Report

```bash
npm run report           # generate + open the Allure report
```

The HTML Playwright report is also written to `playwright-report/`.

## Code review (AI artifact analysis)

```bash
npm run code:review
```

Fails the build if any test/page object breaks the conventions (xpath, css,
sleeps, locators leaking into tests, raw `page.` use in specs).

> **This is a _simulated_ AI skill, not a real one.** It's a deterministic
> static analyzer that encodes the review a senior would do, as regex rules. A
> real AI skill would ship a `SKILL.md` rubric and call an LLM on the diff for
> semantic review — I skipped that for the time box. The simulation still gives
> a real CI gate with no API key, cost, or flakiness, and shows exactly where
> the LLM layer would plug in.

## Project layout

```
src/
  config.ts                     env + credentials
  pages/                        page objects (base, login, inventory, cart)
  fixtures/test.fixtures.ts     DI container (page objects + API client)
  factories/test-data.factory.ts   test-data builder
  api/jsonplaceholder.client.ts typed API client
  schemas/jsonplaceholder.schema.ts  Zod response contracts
tests/
  auth.setup.ts                 shared storageState login
  ui/cart.spec.ts               UI: login (shared) + add to cart + verify
  api/jsonplaceholder.spec.ts   API: GET + contract assertions
scripts/code-review.ts          AI code-review skill (artifact analysis)
.github/workflows/ci.yml        CI: tests + Allure upload + AI artifact analysis
postman/                        Part 2 collection + environment
sql/                            Part 3 query
```

## Design decisions

- **POM + fixtures/DI** keeps specs readable as behaviour and makes locators the
  page object's single responsibility; fixtures give clean per-test wiring with
  no manual setup.
- **Shared storageState auth** removes repeated logins — faster, and login is
  tested once where it belongs (the setup), not in every spec.
- **Zod schema validation** turns the API "assert the contract" into precise,
  field-level checks (including non-empty strings) instead of scattered `expect`s.
- **Deliberately skipped**: multi-browser matrix, visual testing, and deep
  negative-path coverage — the task asks for structure over coverage, so I kept
  one meaningful test per layer and invested in the scaffolding.
- **With more time**: cross-browser projects, API mocking for isolation, a
  richer factory (Faker), trace-on-CI dashboards, and expanding the code-review
  skill into an LLM-backed reviewer for semantic (not just regex) checks.

## Parts 2 & 3

- **Postman** — `postman/jsonplaceholder.postman_collection.json` and
  `...environment.json`. Both GETs assert status 200 and loop the array asserting
  key properties are not empty/null/undefined; host is the `{{baseUrl}}` env var.
  Verified with newman: 7 assertions, 0 failures.
- **SQL** — `sql/united-package-shipper.sql` (customers + countries that used
  "United Package" as shipper, W3Schools Northwind).

## Assumptions

- saucedemo `standard_user` / `secret_sauce` are the default credentials
  (overridable via `.env`, see `.env.example`).
- The task's fixed target URLs are the defaults; both are env-overridable.
