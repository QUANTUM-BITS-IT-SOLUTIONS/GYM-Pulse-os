

# GainVault — Gym Performance & Revenue Intelligence OS

Rename the project to **GainVault** — a unique, premium brand name that conveys both fitness (Gain) and secure data intelligence (Vault). Tagline: "Unlock your gym's true potential."

---

## Phase 1: Supabase Database Setup

Create the full Supabase schema mirroring current types:

**Tables:**
- `branches` — id, name, address, area_sq_ft, created_at
- `gym_packages` — id, branch_id, name, price, duration_months, includes_pt, pt_sessions_per_month, category, trainer_cost_allocation
- `trainers` — id, branch_id, name, specialization, join_date, salary, commission_rate, phone, email, avatar_url
- `members` — id, branch_id, name, email, phone, package_id (FK), trainer_id (FK nullable), join_date, renewal_date, status, last_visit, engagement_streak, satisfaction_rating, pt_interaction_count, class_variety_index, total_revenue, avatar_url
- `class_sessions` — id, branch_id, name, trainer_id (FK), day_of_week, start_time, end_time, capacity, price_per_session, category
- `attendance` — id, branch_id, member_id (FK), class_id (FK nullable), trainer_id (FK nullable), date, check_in, check_out, type
- `payments` — id, branch_id, member_id (FK), amount, date, package_id (FK nullable), type, payment_mode, status, is_refund, notes
- `transformation_records` — id, branch_id, member_id (FK), date, weight, body_fat, muscle_mass, notes
- `audit_log` — id, branch_id, timestamp, user_id, action, entity_type, entity_id, details, old_value, new_value
- `profiles` — id (FK auth.users), full_name, branch_id, avatar_url, created_at
- `user_roles` — id, user_id (FK auth.users), role (enum: founder/manager/trainer), linked_trainer_id (FK nullable)

**Enums:** app_role, payment_mode, payment_status, member_status, day_of_week, attendance_type

**RLS:** All tables use branch-scoped RLS via `has_role()` security definer function. Founders see all; Managers see branch data minus salary; Trainers see only their members/classes.

**Seed data:** Insert the existing mock data set (400 members, 12 trainers, etc.) via migration.

## Phase 2: Authentication

- Login/signup page with email/password using Supabase Auth
- Password reset flow with `/reset-password` route
- Auto-create profile + default role on signup via DB trigger
- Protected routes — redirect unauthenticated users to `/login`
- Auth context provider wrapping the app

## Phase 3: Backend Service Layer

Replace in-memory stores with Supabase queries:

- Create `src/backend/services/` with typed functions: `memberService`, `trainerService`, `classService`, `paymentService`, `attendanceService`, `auditService`
- Each service wraps Supabase client calls with proper error handling
- Use React Query for data fetching, caching, and mutations
- Keep analytics engine (`src/backend/analytics/`) unchanged — it receives data arrays from services
- Update all page components to use React Query hooks instead of Zustand stores

## Phase 4: Branding & Polish

- Rename to **GainVault** across: `index.html` title/meta, sidebar logo text, top bar, package.json name
- Update favicon and OG tags
- Ensure all 12 pages work end-to-end with real Supabase data

## Implementation Order

1. Connect external Supabase project
2. Run migrations (schema + seed data + RLS + triggers)
3. Build auth pages (login, signup, reset-password)
4. Create service layer + React Query hooks
5. Update all pages to use services instead of mock stores
6. Rebrand to GainVault

