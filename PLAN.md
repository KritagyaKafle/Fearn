# Fearn Build Plan

## Source Of Truth

- Product spec: `fearn-app-spec.md`
- Coding/process rules: `CLAUDE.md`

## Assumptions

- Fearn is a personal, single-user app. No accounts, teams, sharing, invoice generation, or client-facing surfaces.
- V1 should be local-first unless a backend is explicitly chosen later. A private ledger should not require a network round trip for basic use.
- The implementation plan is stack-neutral for now. If this repo becomes a web app, the conservative default is TypeScript with a small client app, local persistence, and a later sync/backend boundary only if requested.
- Currency conversion needs a rate source, but received payments must store the converted amount and rate metadata at log/receive time so historical totals do not drift.

## Success Criteria

- Setup takes the user to a working dashboard after setting base currency and monthly goal.
- A client can be added, archived, and still contribute to historical totals.
- A payment can be created in under 10 seconds from the primary action.
- Received payments keep locked converted values.
- Pending payments show current estimated converted values.
- Dashboard totals update immediately after create/edit/delete/mark-received actions.
- Analytics stay simple: by month, by client, and by currency.

## Scope Guardrails

Do not add these unless the spec changes:

- Invoices, invoice PDFs, overdue states, reminders, or client portals.
- Login, teams, organizations, roles, sharing, or collaboration.
- Projects, jobs, proposals, contracts, CRM pipelines, or task tracking.
- Tax planning, budget planning, AI insights, notifications, or complex reporting.
- Recurring payment automation.

## Milestones

### 1. Project Foundation

Scope:
- Choose final stack and app shell.
- Add formatting, linting, and test runner.
- Establish routing for the three bottom-nav sections: Dashboard, Clients, Payments.

Verify:
- App launches locally.
- Empty state routes render without runtime errors.
- Basic tests run with one passing smoke test.

### 2. Domain Model And Persistence

Scope:
- Define `Settings`, `Client`, and `Payment` types.
- Implement local persistence adapter.
- Add deterministic selectors for dashboard and analytics calculations.

Rules:
- Keep `Payment` tied directly to `Client`.
- Do not add `Project`, `Invoice`, `User`, or `Organization` entities.

Verify:
- Unit tests cover received totals, pending totals, archived clients, and monthly filtering.

### 3. Currency Conversion

Scope:
- Add conversion service boundary.
- Store locked conversion details on received payments.
- Recalculate pending estimates from current/latest available rates.
- Provide a manual fallback path if live rates are unavailable.
- Cache latest rates so the app remains usable when the rate source is temporarily unavailable.

Verify:
- Changing exchange rates does not alter old received totals.
- Pending converted amounts update when the active rate changes.
- Tests cover missing rates, same-currency payments, and marking pending payments as received.

### 4. Setup Flow

Scope:
- First-run screen for base currency and monthly goal.
- Persist settings before showing the main app.
- Allow settings edits later without disturbing historical payment conversions.

Verify:
- No dashboard totals appear before setup is complete.
- Editing monthly goal updates progress only.

### 5. Clients

Scope:
- Add, edit, archive, and view client details.
- Show active clients by default.
- Preserve archived client payment history.

Verify:
- Archived clients disappear from active lists but remain in analytics and historical totals.

### 6. Payments

Scope:
- Add, edit, delete payments.
- Mark pending as received.
- Default payment currency to the selected client's default currency.
- Filter by client, status, and month.

Verify:
- Primary payment flow can be completed quickly with defaults.
- Marking pending as received locks the converted amount at that moment.

### 7. Dashboard And Analytics

Scope:
- Summary cards: month earned, all-time earned, pending, goal progress, client count, top client.
- Simple monthly earnings chart.
- Simple client and currency breakdowns.

Verify:
- All numbers are derived from the same selectors used in tests.
- Empty, low-data, and mixed-currency states are clear.

### 8. Polish And Release Readiness

Scope:
- Responsive layout for mobile-first use.
- Keyboard focus states and reduced-motion support.
- Micro-interactions limited to 150-250ms.
- Data export/import decision if requested for private backup.

Verify:
- Core flows pass manual QA on mobile and desktop widths.
- Tests cover calculation-heavy behavior.
- No out-of-scope invoicing, auth, sharing, overdue, tax, recurring, or team features have slipped in.
- No analytics view introduces more than monthly, client, or currency breakdowns.

## Suggested Agent Delegation

Use agents only when implementation work can be split cleanly. Recommended roles:

- Product guardrail agent: checks every proposed feature against the v1 exclusions.
- Data/model agent: owns types, persistence, calculation selectors, and currency conversion tests.
- UI implementation agent: owns screens and components after `DESIGN.md` is accepted.
- QA agent: writes calculation and flow tests, then verifies edge cases.
- Accessibility/design review agent: checks responsive behavior, focus states, contrast, and reduced motion.

No local `agents` CLI or agent manifest is present in this repository at the time this plan was written, so there is nothing concrete to download from the workspace yet.

## Out Of Scope For V1

- Invoice PDFs
- Client portal or sharing
- Multi-user/team support
- Recurring payment automation
- Tax set-aside calculations
- Overdue/reminder workflows
- Project/job grouping
