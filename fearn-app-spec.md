# Fearn — Personal Freelance Earnings Tracker
### Final Spec / Build Prompt

Fearn is a **personal, single-user** app for a freelancer to privately track their own clients and payments — not a client-facing tool, no invoicing portal, no multi-user access. It should feel like a simple, calm dashboard you check to instantly know: How much have I earned? What's still pending? How many clients do I have? Who pays me the most? How close am I to my goal this month?

---

## 1. Data Model (kept minimal)

```
Settings
  - base_currency
  - monthly_goal (current)

Client
  - name
  - default_currency
  - notes (optional)
  - is_archived (bool)

Payment
  - client_id
  - amount
  - currency
  - converted_amount (auto-converted to base currency)
  - date
  - status: received / pending
  - note (optional — e.g. "logo design", "March retainer")
```

That's it — no separate Job/Project entity, no Invoice entity. A payment is just tied to a client with an optional note describing what it was for. If you later want to group payments under a project, that can be added — but it's not needed to start.

**Key rules:**
- Received payments store the converted amount at the time you log them (locked, doesn't drift with future rate changes).
- Pending payments show a live-converted estimate.

---

## 2. Process Flow

1. **Setup (one-time):** set base currency, set monthly earning goal.
2. **Add a client:** name, default currency, optional note.
3. **Log a payment:** pick client → amount → currency → received or pending → optional note.
4. **Dashboard shows, instantly:**
   - Total earned (this month / all-time)
   - Total pending
   - Progress toward monthly goal
   - Number of clients
   - Top-earning client
5. **Manage:** edit or delete a payment, mark a pending payment as received, archive a client you no longer work with (keeps their history, just hides them from the active list).
6. **Analytics (simple):** earnings by month, earnings by client, currency breakdown.

---

## 3. Design System

**Philosophy:** Minimal • Fast • Calm • Personal

**Visual style:**
- Light grey neutral theme; white cards with subtle elevation
- Soft shadows, rounded corners, generous whitespace
- Micro-animations only, 150–250ms

**Color palette:**
| Role | Color |
|---|---|
| Primary | Soft Charcoal / Slate Grey |
| Background | Off White / Light Grey |
| Accent | Muted Blue |
| Received | Green |
| Pending | Amber |

*(No "overdue" state — this is a personal log, not an invoice tracker chasing clients.)*

**Typography:**
- Inter, Geist, or Manrope
- Large numbers for earnings
- Hierarchy: **Money → Client name → Status**

---

## 4. Layout & Navigation

**Single-screen-first approach** — since this is personal use, keep navigation shallow.

**Bottom navigation — 3 sections:**
1. **Dashboard** — total earned, pending, goal progress, client count, top client
2. **Clients** — simple list, tap to see their payment history
3. **Payments** — full log of every payment, filterable by client/status/month

**Components:**
- Summary cards (earned / pending / goal progress)
- Client list with mini earnings total per client
- Payment list (client name, amount, date, status chip)
- Floating action button — log a payment in one tap-through
- Simple line or bar chart for monthly earnings

**Interaction principles:**
- Logging a payment should take under 10 seconds
- Default currency = client's default currency
- Totals update instantly

---

## 5. Deliberately Left Out (keep it simple)

- No invoicing or invoice PDFs
- No client-facing views or sharing
- No recurring/retainer automation
- No tax set-aside calculator
- No overdue/reminder system
- No multi-user or team access

If any of these become useful later, they can be added — but the point of v1 is a fast personal ledger, not a business tool.
