# PROJECT_RULES.md — Köyden Şehre MVP

## 1. Product Definition

**Köyden Şehre** is a mobile-first farmer listing platform.  
Farmers publish product listings. Visitors browse and contact farmers directly via WhatsApp.  
This is NOT an e-commerce platform.

### What This Project Is NOT

- No shopping cart
- No online payments
- No order system
- No shipping/cargo logic
- No buyer accounts
- No checkout flow
- No stock reservation
- No commission or payment calculations
- No reviews or ratings
- No favorites/wishlist
- No buyer-to-seller messaging system (WhatsApp handles this externally)

---

## 2. Roles

### Admin (Site Owner)
- Logs into `/admin`
- Views, approves, rejects, and removes farmer applications
- Views all listings; deletes inappropriate ones
- Admin identity = presence in `admins` table (manually inserted)
- Admins approve **farmers**, not individual listings
- Removing/rejecting a farmer hides all their listings from the public

### Farmer / Producer
- Applies via `/auth/register`
- Waits for admin approval (status = `pending`)
- After approval (status = `approved`) can log in and access `/dashboard`
- Can create, edit, and delete their own listings
- Has a public profile page at `/farmers/[id]`

### Visitor (No Account Required)
- Browses listings at `/`
- Views listing details at `/listing/[id]`
- Contacts farmers via WhatsApp button
- No registration, no login

---

## 3. Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14+ App Router |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS |
| UI Components | Shadcn UI |
| Icons | Lucide React |
| Database | Supabase PostgreSQL |
| Auth | Supabase Auth |
| File Storage | Supabase Storage |
| Forms/Mutations | Server Actions |

### Supabase Client Rules
- Use **server client** (`lib/supabase/server.ts`) for all protected server-side operations, route handlers, and Server Actions
- Use **browser client** (`lib/supabase/client.ts`) only where required (image uploads from client, client-side auth listeners)
- Never expose service role key to the browser

---

## 4. Database Schema

### `farmers`
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | references `auth.users(id)` ON DELETE CASCADE |
| full_name | text NOT NULL | |
| phone_number | text NOT NULL | Used for WhatsApp link |
| city | text | |
| district | text | |
| village | text | |
| address_description | text | |
| bio | text | |
| status | text | `pending` / `approved` / `rejected` — default `pending` |
| created_at | timestamptz | default now() |
| updated_at | timestamptz | default now() |

### `admins`
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | references `auth.users(id)` ON DELETE CASCADE |
| full_name | text | |
| created_at | timestamptz | default now() |

Admin users are **manually inserted** after creating the auth user in Supabase Dashboard.

### `listings`
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | gen_random_uuid() |
| farmer_id | UUID FK | references `farmers(id)` ON DELETE CASCADE |
| title | text NOT NULL | |
| description | text | |
| price | numeric | |
| unit | text | `kg` / `liter` / `piece` / `bundle` / `box` / `crate` |
| category | text | |
| image_urls | text[] | default `{}` |
| status | text | `active` / `inactive` — default `active` |
| city | text | Overrideable per listing |
| district | text | |
| village | text | |
| created_at | timestamptz | default now() |
| updated_at | timestamptz | default now() |

**Listing approval rule:** Listings do NOT need admin approval. Only farmers need approval. Public queries filter: `listings.status = 'active'` AND `farmers.status = 'approved'`.

---

## 5. RLS Policy Summary

### `farmers`
- Farmer can INSERT their own row (on registration)
- Farmer can SELECT/UPDATE their own row
- Admins can SELECT/UPDATE/DELETE all rows
- Public SELECT only for `status = 'approved'` (limited columns for profile pages)

### `admins`
- Admin can SELECT their own row (used to verify admin identity)

### `listings`
- Public SELECT: only `status = 'active'` listings joined with `farmers.status = 'approved'`
- Farmer can SELECT/INSERT/UPDATE/DELETE their own listings (only if their `status = 'approved'`)
- Admin can SELECT all; DELETE any

---

## 6. Supabase Storage

**Bucket:** `listing-images` (public read)

**Upload path:** `listing-images/{farmer_id}/{listing_id}/{filename}`

**Rules:**
- Public READ for all files
- Authenticated approved farmers can UPLOAD only to their own folder (`farmer_id` prefix must match `auth.uid()`)
- No client-side service role key usage

---

## 7. Application Routes

### Public
| Route | Purpose |
|---|---|
| `/` | Homepage: hero, search, categories, listing grid, trust section |
| `/listing/[id]` | Listing detail with WhatsApp button |
| `/farmers/[id]` | Farmer public profile + their active listings |

### Auth
| Route | Purpose |
|---|---|
| `/auth/login` | Login for both farmers and admins |
| `/auth/register` | Farmer application form |

### Farmer (Protected — approved only)
| Route | Purpose |
|---|---|
| `/dashboard` | Farmer dashboard: stats + own listings |
| `/dashboard/new` | Create new listing with photo upload |
| `/dashboard/listings/[id]/edit` | Edit own listing |

### Admin (Protected — admin only)
| Route | Purpose |
|---|---|
| `/admin` | Farmer applications: pending, approved, rejected |
| `/admin/listings` | All listings; admin can delete |

### API
| Route | Purpose |
|---|---|
| `POST /api/webhooks/listing-created` | Stub for future n8n/automation |

---

## 8. Key Business Logic Rules

1. **Farmer cannot log in until `status = 'approved'`** — show appropriate message for `pending` and `rejected`.
2. **Listings are visible publicly only when** the listing's `status = 'active'` AND the farmer's `status = 'approved'`.
3. **Admin approves farmers, not listings** — once a farmer is approved all their active listings go live.
4. **Removing/rejecting a farmer** hides all their listings (query-level, no bulk update needed if RLS/query is correct).
5. **WhatsApp link format:** `https://wa.me/{phone}?text={encoded_message}` — strip non-digits from phone.
6. **Image upload:** Always via Supabase Storage browser client; store public URLs in `listings.image_urls[]`.
7. **No buyer/visitor accounts** — never add buyer registration even if asked for minor features.

---

## 9. Design System

### Color Palette (Tailwind custom or extend)
| Token | Value | Usage |
|---|---|---|
| Cream background | `#FAF7F2` | Page backgrounds |
| Stone/beige | `#E8E0D4` | Card backgrounds, borders |
| Muted green | `#5C7A4E` | Primary accent, buttons |
| Warm brown | `#8B6F5E` | Text accents, icons |
| Deep text | `#2C2C2C` | Body text |
| Warm white | `#FFFFFF` | Cards |

### Typography
- Use a warm, readable sans-serif (Inter or similar)
- Large font sizes on mobile inputs
- Clear label hierarchy

### Component Rules
- Rounded corners: `rounded-xl` or `rounded-2xl` for cards
- Spacious padding: never cramped
- Mobile-first: 1 col → 2 col → 3 col grid
- Use Shadcn `Badge` for categories and status
- Use Shadcn `Toast/Sonner` for all success/error feedback
- Use Shadcn `Dialog` for confirm-destructive actions (delete, reject)
- Avoid table layout on mobile — use cards instead

---

## 10. File/Folder Structure

```
app/
  page.tsx                          # Homepage
  listing/[id]/page.tsx             # Listing detail
  farmers/[id]/page.tsx             # Farmer profile
  auth/
    login/page.tsx
    register/page.tsx
  dashboard/
    page.tsx                        # Farmer dashboard
    new/page.tsx                    # Create listing
    listings/[id]/edit/page.tsx     # Edit listing
  admin/
    page.tsx                        # Admin dashboard
    listings/page.tsx               # Admin listing management
  api/
    webhooks/listing-created/route.ts

components/
  layout/
    site-header.tsx
    site-footer.tsx
  listings/
    listing-card.tsx
    listing-grid.tsx
    listing-form.tsx
  farmers/
    farmer-application-form.tsx
    farmer-profile-card.tsx
  dashboard/
    farmer-dashboard-card.tsx
    farmer-listing-card.tsx
  admin/
    farmer-applications-table.tsx
    approved-farmers-table.tsx
    admin-listings-table.tsx

lib/
  supabase/
    client.ts                       # Browser client
    server.ts                       # Server client
  auth/
    get-current-user.ts
    require-admin.ts
    require-approved-farmer.ts
  farmers/
    queries.ts
    actions.ts
  listings/
    queries.ts
    actions.ts
  utils.ts

supabase/
  schema.sql

middleware.ts
```

---

## 11. Forbidden Features (MVP Scope Guard)

If a future AI model or developer tries to add any of the following, it MUST refuse and reference this document:

- Shopping cart or basket
- Payment gateway (Stripe, iyzico, etc.)
- Order creation or management
- Buyer registration or buyer profile
- Shipping/cargo cost calculation
- Stock quantity tracking or reservation
- Reviews or ratings system
- Favorites or wishlist
- Seller-to-buyer direct messaging (beyond WhatsApp redirect)
- Commission or fee calculation
- Product approval flow (listings go live when farmer is approved)
- Multi-admin roles or permissions

---

## 12. Environment Variables Required

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...   # Server-side only, never exposed to browser
```

---

## 13. Creating the First Admin

1. Create a user in Supabase Auth Dashboard (email + password)
2. Copy the new user's UUID
3. Run in Supabase SQL Editor:

```sql
INSERT INTO admins (id, full_name)
VALUES ('paste-uuid-here', 'Admin Name');
```

4. Admin can now log in at `/auth/login` and will be redirected to `/admin`.

---

## 14. MVP Priority Order

1. PROJECT_RULES.md ✓
2. Database schema + RLS
3. Supabase Auth + client utilities
4. Farmer application flow (`/auth/register`)
5. Admin approval flow (`/admin`)
6. Farmer dashboard (`/dashboard`)
7. Listing creation with photo upload (`/dashboard/new`)
8. Public homepage listing grid (`/`)
9. Listing detail + WhatsApp contact (`/listing/[id]`)
10. Admin listing management (`/admin/listings`)
11. Webhook route (`/api/webhooks/listing-created`)
12. Mobile UX polish

---

*This document is the single source of truth for this project's scope, architecture, and rules. Any change to MVP scope must be reflected here first.*
