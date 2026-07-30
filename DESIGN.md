# Fearn Design Direction

## Product Feel

Fearn should feel like a private financial cockpit for one freelancer: calm, fast, legible, and slightly tactile. The interface should not feel like accounting software, a CRM, or an invoice-chasing tool. It is a personal earnings log that answers the user's money questions at a glance.

Design thesis:
- Money is the visual priority.
- Client names are the second priority.
- Status is supportive, never loud.
- Every screen should make logging a payment feel close at hand.

## Design Tokens

### Color

| Token | Hex | Use |
|---|---:|---|
| `paper` | `#F6F7F5` | App background |
| `surface` | `#FFFFFF` | Cards, sheets, nav |
| `ink` | `#273039` | Primary text and key numbers |
| `muted` | `#737D86` | Secondary labels |
| `line` | `#E2E6E9` | Dividers and quiet borders |
| `blue` | `#6E8FAF` | Primary action, selected nav, chart accent |
| `green` | `#4F9D69` | Received state |
| `amber` | `#C7923E` | Pending state |

The palette stays neutral but avoids becoming monochrome. Blue is the control color, green and amber are reserved for payment meaning.

### Typography

- Display/data: Geist or Manrope, 600-700, tabular numbers for money.
- Body/UI: Inter or Geist, 400-600.
- Captions: same family as body, smaller size, medium weight, high letter spacing avoided.

Type scale:

| Role | Size | Weight |
|---|---:|---:|
| Primary money | 40-48px | 700 |
| Card money | 24-28px | 650 |
| Section title | 18-20px | 650 |
| Row title | 15-16px | 600 |
| Body | 14-16px | 400-500 |
| Caption/chip | 12-13px | 500-600 |

Hierarchy:
- Dashboard money values: largest type in the app.
- Client names: strong medium text.
- Status chips: compact color-coded text.
- Notes and dates: muted and secondary.

### Spacing

- Page gutter: 16px mobile, 24px tablet, 32px desktop.
- Section gap: 24-32px.
- Card padding: 16px mobile, 20px desktop.
- Row height: 56-64px.
- Form control height: 44-48px.
- Bottom nav height: 64-72px.

### Shape And Motion

- Card radius: 8px.
- Bottom nav radius: 0 on page edge, 8px for selected indicator.
- Status chip radius: full pill.
- Shadows: very soft, only where layering matters.
- Motion: 150-250ms, ease-out, no decorative bouncing.
- Reduced motion: replace animated transitions with direct state changes.
- Focus: visible 2px outline using `blue`, offset 2px, never removed.

## Signature Element

The memorable element is the **monthly ledger rail**: a slim horizontal progress rail on the dashboard that combines goal progress, received money, and pending estimates.

- Solid green segment: received this month.
- Soft amber ghost segment: pending estimate.
- Small tick: monthly goal.
- Tap/click opens the month breakdown.

This is the one intentional visual risk. It makes Fearn feel like a personal earnings instrument instead of a generic card dashboard, while still staying quiet.

## App Structure

Bottom navigation:
- Dashboard
- Clients
- Payments

Primary action:
- Floating action button for logging a payment.
- On mobile, it sits above the bottom nav.
- On desktop, it can become a fixed "Log payment" action in the app header while the bottom nav becomes a compact side/top rail if needed.

## Screen Plans

### Dashboard

Job:
- Answer "How am I doing?" within seconds.

Layout:

```text
+------------------------------------------------+
| Month selector                         Settings |
|                                                |
| Earned this month                              |
| $4,820                                         |
| [monthly ledger rail: received | pending | goal]|
|                                                |
| [Pending] [Goal progress]                      |
| [Clients] [Top client]                         |
|                                                |
| Monthly earnings chart                         |
| Recent payments                                |
+------------------------------------------------+
```

Key states:
- Empty: show setup-driven prompt to add first client/payment.
- Below goal: rail goal tick remains visible.
- Above goal: rail extends beyond goal with restrained success copy.

### Clients

Job:
- Show who the user works with and who contributes most.

Layout:

```text
+------------------------------------------------+
| Clients                              Add client |
| Search / active-archived filter                 |
|                                                |
| Client row: name, default currency, total       |
| Client row: name, default currency, pending     |
| Client row: archived history                    |
+------------------------------------------------+
```

Client detail:
- Client name and default currency.
- Lifetime earned.
- Pending estimate.
- Payment history filtered to this client.
- Archive action in a secondary position.

### Payments

Job:
- Provide the full ledger and fast correction.

Layout:

```text
+------------------------------------------------+
| Payments                           Log payment |
| Filters: client / status / month               |
|                                                |
| Date   Client        Note           Amount      |
| Status chip                         Base value  |
+------------------------------------------------+
```

Payment row priority:
- Client name
- Amount
- Date
- Status
- Optional note

## Log Payment Flow

Target time: under 10 seconds.

Steps:
1. Choose client.
2. Amount field focuses immediately.
3. Currency defaults to client's default currency.
4. Status defaults to received, with pending as a clear toggle.
5. Optional note.
6. Save.

Interaction details:
- Use a bottom sheet or modal on mobile.
- Keep the save action fixed and visible.
- After save, update totals immediately and close the sheet.
- Show a compact confirmation, not a celebratory animation.

## Component Inventory

- App shell with bottom nav.
- First-run setup form.
- Summary card.
- Monthly ledger rail.
- Client row.
- Client detail sheet/page.
- Payment row.
- Status chip.
- Payment form sheet.
- Filter controls.
- Simple monthly chart.
- Empty state.
- Settings sheet.

## Content Voice

Use plain, private-ledger language:
- "Log payment"
- "Mark received"
- "Pending estimate"
- "Archived clients"
- "Monthly goal"

Avoid:
- "Invoice"
- "Overdue"
- "Customer"
- "Team"
- "Automated reminder"

## Self-Critique

Potential scope creep:
- Charts can easily become a full analytics suite. Keep them to monthly, client, and currency breakdowns.
- Currency conversion can become complex. V1 should lock received conversions and estimate pending conversions, nothing more.
- Client detail can drift toward CRM. Keep notes lightweight and payment history central.
- Avoid AI insights, budget planning, reminders, and notification systems in v1.

Potential design risk:
- A grey/white app can become generic. The monthly ledger rail, precise number typography, and restrained status colors carry the identity without adding decoration.
