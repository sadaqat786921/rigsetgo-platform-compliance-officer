# RigSetGo – Compliance Officer Portal (clickable working design)

A complete, clickable working design of the **Compliance Officer** role in the RigSetGo Platform (Super Admin) portal, for the Atlanta construction equipment rental marketplace. Front-end only with sample data: no backend, no API keys, no environment variables. It opens directly in Figma Make.

- **User:** Rachel Kim, **Compliance Officer** at RigSetGo (`ME` in `src/data/seed.ts`, user `U-4`). Invited by Nick, Super Admin.
- **Role (locked, ready-made):** "Verifies suppliers, reviews documents, moderates listings and reviews." Exactly the access the Platform portal gives this role: **Dashboard, Supplier Verification, Companies & Users, Listings Moderation, Categories & Catalog, Compliance Documents, Reviews Moderation, Audit History**.
- **Can do:** approve suppliers (only when every check is done), ask for more information, reject and reopen applications; accept or reject business and equipment documents, send reminders; approve, send back, keep, take down and restore listings; approve or reject storefront name/phone/email changes; add and change categories with their required documents; keep or remove reported reviews; read and export the audit history.
- **Companies & Users is view only.** Suspending or reinstating a supplier, company or person is decided by Nick (Super Admin) and shown as information.
- **Not part of this role:** bookings, deliveries, support (Support Agents); payments, payouts, credit, reports (David Owens, Finance); fees, staff, settings (Nick). Opening those links shows a "not part of your role" page naming who looks after it.
- **Same design system, layout and sample data as** the Platform Super Admin portal: https://github.com/sadaqat786921/rigsetgo-super-admin-platform
- **Source of truth:** RigSetGo BRD v1.1 (with client comments), the approved user flows in FigJam and the approved navy design.
- **Demo date:** Friday, November 20, 2026 (`TODAY`).

## Demo sign-in

1. Any email and any password on the sign-in screen.
2. Security code **482193**. Three wrong codes lock the account (unlock screen with an "unlock link" demo button).
3. A 4-step welcome tour opens after the first sign-in (re-open it from the profile menu).
4. New staff member? `#/invite` shows Nick's invitation (accept or decline, set up sign-in, then security code).
5. **Reset demo data** is in the profile menu. Demo changes are kept in `sessionStorage` (`rsg-compliance-*`).

## Tech

- React 19 + Vite + TypeScript, `HashRouter`. Entry: `index.html` → `src/main.tsx` → `src/App.tsx`.
- Icons: `@tabler/icons-react`. Font: `@fontsource/inter` (400/500/600/700). One font everywhere.
- Plain CSS design tokens and all component styles in `src/styles/app.css` (no Tailwind).
- Images are built into the code in `src/data/images.ts`; every `<img>` uses `img(path)`. Originals stay in `public/images`.
- `npm install` then `npm run dev`. `npm run build` type-checks and builds.

## Structure

```
src/
  main.tsx, App.tsx          routes (HashRouter) + "not part of your role" page (NOT_MINE: section → who looks after it)
  styles/app.css             design tokens + every component style
  data/types.ts              data model
  data/seed.ts               all sample data, TODAY, ME (Rachel Kim), MY_SECTIONS
  data/utils.ts              date helpers
  data/rules.ts              routes, verification checks, queues + sidebar counts, CSV download
  data/actions.ts            accept/reject document, supplier re-upload (demo), listing paused while a document is expired
  store/store.tsx            app state + auth in sessionStorage, update() with history/notification/toast, resetDemo()
  components/Layout.tsx      sidebar (8 sections, short one-line labels, "My day" card), header (search companies, people, listings, documents; notifications; profile menu), help, tour
  components/ui.tsx, kit.tsx shared UI
  pages/Auth.tsx             sign in, security code, locked, accept invitation
  pages/Dashboard.tsx        KPIs, paused-bookings banner, suppliers waiting, work waiting, expiry dates, my recent decisions
  pages/Verification.tsx     supplier list + detail (checks, documents, approve, ask for info, reject, reopen)
  pages/Companies.tsx        suppliers, contractors, people + company detail (view only)
  pages/Listings.tsx         listings moderation + storefront changes
  pages/Catalog.tsx          categories, required documents, detail fields
  pages/Compliance.tsx       documents: accept/reject, reminders, demo new upload
  pages/Reviews.tsx          reported reviews: keep/remove
  pages/Audit.tsx            audit history filter + CSV
  pages/Account.tsx          my account
```

## Routes and every flow

| Route | Screen | What works |
|---|---|---|
| `#/login`, `#/login/code`, `#/login/locked` | Sign in | Email + password, forgot password, security code, 3 wrong codes lock, unlock link, link to accept an invitation |
| `#/invite` | Accept invitation | Nick's invitation as Compliance Officer: what the role can and cannot do → Accept → set up sign-in (validation) → security code → tour → dashboard. "This invitation is not for me" → confirm → declined |
| `#/` | Dashboard | KPIs (suppliers to verify, documents to review, listings to check, reported reviews); bookings-paused banner; **Suppliers waiting for you** (checks done, status); **Work waiting** (7 queues); **Expiry dates to watch**; my recent decisions |
| `#/verification`, `#/verification/:id` | Supplier Verification | Tabs, search; checks before approval; view/download, accept or reject each document (reason); **Approve** only when every check is done (Verified badge); ask for more information + demo "supplier sends it"; reject (reason); reopen; suspend/reinstate shown as Nick's decision |
| `#/companies`, `#/companies/:id` | Companies & Users | Suppliers / Contractors / People, status filter, search, CSV; company detail (people, bookings, listings, documents, history) — view only |
| `#/listings` | Listings Moderation | To check / New / Changed / Reported / Storefront changes / All; listing checks; approve, approve change, ask to fix, keep, take down, restore (reasons); storefront changes approve or reject |
| `#/catalog` | Categories & Catalog | Add / change category (unique name, required documents, detail fields), switch off / on |
| `#/compliance` | Compliance Documents | KPIs, paused-bookings banner, tabs + business/equipment filter, accept / reject (reason), send reminder, demo new upload; accepting a renewed document reopens bookings |
| `#/reviews` | Reviews Moderation | Reported / Published / Decided / All; keep or remove with a reason |
| `#/audit` | Audit History | Filter by area, person, dates and words; CSV export |
| `#/account` | My account | Profile, notifications (new supplier, documents, listing checks, reported reviews), password |
| `#/bookings`, `#/deliveries`, `#/support`, `#/payments`, `#/payouts`, `#/credit`, `#/reports`, `#/fees`, `#/staff`, `#/settings` | Not part of this role | Names the section and who looks after it |

Everything connects: every decision updates the dashboard, sidebar badges, "My day", company history, notifications and Audit History.

## Decisions still to confirm with the client

- Document list per equipment type (sample in Categories & Catalog).
- Whether the Compliance Officer may suspend a supplier (here: Nick decides; shown as information).
- Whether suppliers can reply publicly to reviews (not included).
