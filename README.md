# SavaPass

Ticketing platform and club website for **Interact Sf. Sava**, a student Interact club in Bucharest.

**Live:** [interactsfsava.com](https://www.interactsfsava.com)

A student opens an event, pays online and gets a ticket with a QR code by email. At the door, the club's team scans it with a phone camera and the app tells them right away whether the ticket is valid, already used or fake. Around the ticketing sits everything else a club of volunteers needs: a public website, a member area and a board dashboard, so a small team can run events that would otherwise need a lot more people.

## What it does

**Tickets**
- Event pages, Stripe Checkout in RON, cash reservations, tickets issued by staff.
- Ticket email through Resend and a personal ticket page with the QR code.
- Tamper-proof QR codes: each ticket carries an HMAC-SHA256 signed token (`SP1.<ticketId>.<signature>`), so a forged or edited code is rejected.
- Door scanner in the browser (`@zxing/browser`) with atomic check-in, so one ticket can never get in twice, plus a scan history.

**Club website**
- Events and event archive, projects, team, sponsors, district, about and contact pages.

**Members and board**
- Member area with a personal QR code, meeting attendance, gallery and profile.
- Board dashboard: events, members, permissions, meetings, attendance scanning, gallery and statistics.
- Recruitment ("Devino membru"): application form, interview scheduling and staff review.

**Security**
- Postgres Row Level Security on every table (staff-only ticket reads, no ticket enumeration), role-based permissions, idempotent Stripe webhook.

## Stack

Next.js 16 (App Router, server actions) · TypeScript · Tailwind v4 · Supabase (Postgres, RLS, Realtime, Auth) · Stripe · Resend · Vercel

## Layout

- `web/` is the production app.
- The root holds the original design prototype (`SavaPass Prototype.html`) and the product and design docs (`PRODUCT.md`, `PLAN.md`, `HANDOFF.md`, `docs/`).

## Run locally

```bash
cd web
npm install
# create web/.env.local with your own Supabase, Stripe and Resend keys
npm run dev
```

Built by [Alex](https://github.com/balautaalex17-sudo).
