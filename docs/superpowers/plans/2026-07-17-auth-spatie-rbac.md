# Auth + Spatie RBAC Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Complete session auth hardening and Spatie RBAC (roles, permissions, policies, admin UI, tests) for HDRD.

**Architecture:** Vertical slices on Laravel 12 + Inertia React; Spatie Permission as source of truth; policies + scoped queries; Inertia-shared permission list for UI guards.

**Tech Stack:** Laravel 12, Inertia 2, React/TS, Tailwind/shadcn, Spatie Permission, PHPUnit, MySQL/SQLite.

## Global Constraints

- Follow `docs/superpowers/specs/2026-07-17-auth-spatie-rbac-design.md` and the full RBAC prompt
- Do not run `migrate:fresh`
- Do not store roles on `users` table
- Use `web` guard for Spatie
- Disable public registration by default
- Generic login failure messages

---

### Task 1: Install Spatie + user schema + enums + User model

**Files:**
- Create: `app/Enums/UserStatus.php`, `RoleName.php`, `PermissionName.php`
- Create: migration alter users
- Modify: `app/Models/User.php`
- Create: `database/seeders/RolePermissionSeeder.php`
- Modify: `database/seeders/DatabaseSeeder.php`
- Modify: `composer.json` (via composer require)

- [ ] Install `spatie/laravel-permission` (and activitylog if feasible)
- [ ] Publish Spatie migrations/config and migrate
- [ ] Add user columns + enums + HasRoles User model
- [ ] Seed roles/permissions matrix
- [ ] Verify `php artisan db:seed --class=RolePermissionSeeder`

### Task 2: Auth hardening + middleware + Gate

**Files:**
- Create middleware under `app/Http/Middleware/`
- Modify: `bootstrap/app.php`, `LoginRequest`, `AuthenticatedSessionController`, `routes/auth.php`, `AppServiceProvider`
- Create: forced password change page/controller if needed

- [ ] EnsureUserIsActive, EnsurePasswordHasBeenChanged, EnsureClubAccess, EnsureDistrictAccess
- [ ] Gate::before super-admin
- [ ] Login status checks + last_login tracking
- [ ] Disable register routes (config flag)

### Task 3: Policies + providers

**Files:**
- Create policies listed in prompt §22
- Register in `AppServiceProvider` if not auto-discovered

- [ ] Implement core User/Club/District/Member(+related) policies
- [ ] Scope helpers on User model

### Task 4: Admin backend (users/roles/permissions)

**Files:**
- Controllers + Form Requests under `app/Http/`
- Routes in `routes/web.php`

- [ ] CRUD users, assign roles, update status
- [ ] CRUD roles, sync permissions
- [ ] List permissions (read-only for most)

### Task 5: Inertia share + React guards + admin pages

**Files:**
- Modify: `HandleInertiaRequests.php`, `resources/js/types/*`
- Create: hooks/components + pages for Users/Roles/Permissions + 403
- Update navigation

- [ ] Share roles/permissions
- [ ] usePermissions / Can / guards
- [ ] Admin pages wired to controllers

### Task 6: Feature tests + report

**Files:**
- `tests/Feature/Auth/*`, `Authorization/*`, `Users/*`, `DataScope/*`

- [ ] Auth, RBAC, scope tests
- [ ] Run test suite
- [ ] Implementation report

---

## Execution

Proceed inline with Task 1 immediately after plan save (user approved PROCEED).
