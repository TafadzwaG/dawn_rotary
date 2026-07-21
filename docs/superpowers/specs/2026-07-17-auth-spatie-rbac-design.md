# Auth + Spatie RBAC Design

**Date:** 2026-07-17  
**Status:** Approved (full prompt, Approach 1 vertical slices)  
**Source:** Laravel Inertia Spatie Authentication RBAC Implementation Prompt

## Goal

Production-ready session authentication and Spatie role-based access control for the Club Member Directory (HDRD), integrated with existing Laravel 12 + Inertia React stack.

## Existing baseline

- Laravel Breeze-style Inertia auth already present (login, register, password reset, verify email, confirm password, profile)
- Domain tables/models exist for districts, clubs, member-related entities (Member model may still be stubbed/missing)
- `User` has only name/email/password; Spatie not installed

## Architecture

1. **Spatie Laravel Permission** for roles/permissions (`web` guard). No roles column on `users`.
2. **User scoping** via `club_id`, `district_id`, `member_id` + `UserStatus` enum.
3. **Auth hardening**: active-only login, generic errors, throttling, session regenerate/invalidate, disable public registration, must-change-password middleware.
4. **Authorization**: policies + permission middleware; `Gate::before` for super-admin; club/district scope middleware.
5. **Inertia**: share roles + permission names; React `usePermissions` / guards; Users/Roles/Permissions admin pages.
6. **Optional**: `spatie/laravel-activitylog` for audit where practical; 2FA deferred if not already in stack.

## Roles

`super-admin`, `district-officer`, `club-admin`, `club-secretary`, `treasurer`, `member`, `read-only`

## Delivery slices

1. Packages + user schema + enums + User model + RolePermissionSeeder  
2. Middleware + Gate + auth flow updates  
3. Policies + scope helpers  
4. User/Role/Permission controllers + Form Requests + routes  
5. React pages + permission utilities + nav  
6. Feature tests + seed + report  

## Constraints

- No `migrate:fresh` unless authorised  
- Do not break landing page / existing auth pages styling  
- Prefer permissions over role checks except scope/exceptional behaviour  
- Preserve unrelated working functionality  
