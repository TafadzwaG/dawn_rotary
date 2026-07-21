# Rotary Club of Harare Dawn (HDRD)

Member directory and administration platform for **Rotary Club of Harare Dawn** (Early Birds), Rotary District **9210**.

The app manages club membership records, privacy-aware directory views, Excel import/export, user access with role-based permissions, and branded membership card / profile document exports.

---

## Table of contents

- [Tech stack](#tech-stack)
- [Architecture overview](#architecture-overview)
- [Repository layout](#repository-layout)
- [Domain model](#domain-model)
- [Authentication and RBAC](#authentication-and-rbac)
- [Request lifecycle](#request-lifecycle)
- [Key flows](#key-flows)
- [Getting started](#getting-started)
- [Useful commands](#useful-commands)
- [Further reading](#further-reading)

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Backend | PHP 8.2+, Laravel 12 |
| SPA bridge | Inertia.js v2 |
| Frontend | React 19, TypeScript, Vite 6 |
| Styling | Tailwind CSS v4, Radix / shadcn-style UI |
| Auth / RBAC | Laravel auth + Spatie Permission |
| Audit | Spatie Activity Log |
| Spreadsheets | Maatwebsite Excel |
| JS routes | Ziggy |

---

## Architecture overview

HDRD is a classic **Laravel + Inertia** monolith:

1. **Laravel** owns routing, policies, validation, domain actions/services, and persistence.
2. **Inertia** returns React page components with server props (no separate JSON API for the UI).
3. **React** renders pages under `resources/js/pages` and mutates data with Inertia forms / `router`.
4. **Spatie Permission** gates routes and UI (`Can`, sidebar filters).
5. **Scoped Eloquent queries** limit which members/clubs a user can see by role and club/district.

```mermaid
flowchart TB
    subgraph Client
        Browser[Browser]
        React[React + Inertia pages]
        Vite[Vite assets]
    end

    subgraph Server["Laravel application"]
        Routes[Route layer<br/>web / auth / directory / settings]
        MW[Middleware<br/>auth · verified · active · password.changed · permission]
        Ctrl[Controllers]
        Req[Form requests]
        Act[Actions]
        Svc[Services]
        Pol[Policies]
        Models[(Eloquent models)]
        Jobs[Queue jobs<br/>e.g. ProcessMemberImport]
    end

    Browser --> React
    React <-->|Inertia visits / forms| Routes
    Vite --> React
    Routes --> MW --> Ctrl
    Ctrl --> Req
    Ctrl --> Pol
    Ctrl --> Act
    Ctrl --> Svc
    Act --> Models
    Svc --> Models
    Svc --> Jobs
    Jobs --> Models
```

### Backend layering

| Layer | Responsibility | Examples |
| --- | --- | --- |
| Controllers | HTTP in/out, authorize, call actions/services | `MemberController`, `MemberExportController` |
| Form requests | Validation + authorize | `StoreMemberRequest`, `CreateUserFromMemberRequest` |
| Actions | Single write use-cases | `CreateMemberAction`, `UploadMemberPhotoAction`, `CreateUserFromMemberAction` |
| Services | Queries, privacy shaping, import/export | `MemberSearchService`, `MemberPrivacyService`, `MemberExportService` |
| Policies / middleware | Authorization boundaries | `MemberPolicy`, `permission:*`, `role:super-admin` |

### Frontend layering

| Layer | Responsibility |
| --- | --- |
| `pages/` | Inertia page components (one route → one page) |
| `layouts/` | App sidebar shell, auth layouts, settings layout |
| `components/` | Shared UI (`ui/*`), `Can`, breadcrumbs, appearance toggle |
| `pages/members/partials/` | Member-specific forms and dialogs |
| `hooks/` | Permissions, appearance/theme |
| `types/` | Shared TypeScript contracts |

---

## Repository layout

```text
app/
  Actions/                 Domain write operations
  Enums/                   RoleName, PermissionName, statuses, visibility, …
  Exports/                 Excel export classes
  Http/Controllers|Middleware|Requests
  Jobs/                    Queued work (member import)
  Models/                  Eloquent domain
  Policies/
  Services/                Search, privacy, access, import, export
  Support/                 Normalizers, helpers
bootstrap/app.php          Middleware aliases + app bootstrap
config/                    Incl. hdrd.php, permission, activitylog
database/migrations|seeders|factories
docs/superpowers/          Design specs and plans
resources/
  css/app.css              Theme tokens (incl. dark mode)
  js/pages|layouts|components|hooks|types
  views/                   Blade root for Inertia
routes/
  web.php                  Dashboard, users, roles; requires directory.php
  directory.php            Districts, clubs, members, imports, export
  auth.php                 Login, force-change-password, logout
  settings.php             Profile / password / appearance
tests/
```

---

## Domain model

Core hierarchy:

**District → Club → Member** (optional linked **User** for login)

```mermaid
erDiagram
    District ||--o{ Club : has
    Club ||--o{ Member : has
    Member ||--o| User : "optional login"
    Member ||--o{ MemberContact : has
    Member ||--o{ MemberAddress : has
    Member ||--o{ EmergencyContact : has
    Member ||--o{ MemberEmployment : has
    Member ||--o| MemberPrivacySetting : has
    Member ||--o{ MemberDocument : has
    Member ||--o{ MembershipHistory : has
    Member }o--o| Classification : classified_as
    User }o--o| Club : scoped_to
    User }o--o| District : scoped_to
    ImportBatch ||--o{ ImportError : has

    District {
        string name
        string code
    }
    Club {
        string name
        string code
        int district_id
    }
    Member {
        string official_member_id
        string first_name
        string last_name
        string status
        string profile_photo_path
    }
    User {
        string email
        int member_id
        bool must_change_password
    }
```

Privacy is field-level via `MemberPrivacySetting` (`show_email`, `show_profile_photo`, …) plus `directory_visibility` (`public`, `club_members`, `club_officers`, `district_officers`, `private`).  
`MemberPrivacyService` shapes what each viewer receives for directory vs profile payloads.

---

## Authentication and RBAC

### Roles

| Role value | Typical access |
| --- | --- |
| `super-admin` | Full access (all permissions) |
| `district-officer` | District-scoped administration |
| `club-admin` | Club administration |
| `club-secretary` | Club membership operations |
| `treasurer` | Finance-oriented permissions |
| `member` | Own profile / limited directory |
| `read-only` | View-only |

Roles and permissions are seeded by `RolePermissionSeeder`. Permission names live in `App\Enums\PermissionName` (for example `members.view-any`, `members.export`, `members.manage-photo`, `users.create`).

### Authenticated middleware stack

Most app routes use:

```text
auth → verified → active → password.changed
```

Then route-specific `permission:…` or `role:…` middleware.

| Middleware | Purpose |
| --- | --- |
| `auth` | Must be logged in |
| `verified` | Email verified |
| `active` | User status allows authentication |
| `password.changed` | Blocks app until one-time password is changed |
| `permission:*` | Spatie permission check |
| `role:super-admin` | Used for member → login creation |

Member visibility is also enforced in queries (`Member::visibleTo($user)`):

- Super admin → all members  
- District officer → members in district clubs  
- Club-scoped users → their club  
- Linked member users → primarily their own record  

Frontend mirrors permissions with `<Can permission="…" />` / `<Can role="…" />`.

---

## Request lifecycle

```mermaid
sequenceDiagram
    participant B as Browser (React)
    participant I as Inertia
    participant R as Laravel routes
    participant M as Middleware
    participant C as Controller
    participant S as Action / Service
    participant DB as Database

    B->>I: Visit / form submit
    I->>R: XHR / document visit
    R->>M: auth, verified, active, password.changed, permission
    M->>C: Authorized request
    C->>S: Validated input
    S->>DB: Query / persist
    DB-->>S: Models
    S-->>C: Result / DTO-like arrays
    C-->>I: Inertia::render / redirect + flash
    I-->>B: Page props / navigation
```

---

## Key flows

### 1. Login and forced password change

Used when a super admin creates a login for a member (`must_change_password = true`).

```mermaid
flowchart TD
    A[Login] --> B{Credentials valid?}
    B -->|No| A
    B -->|Yes| C{Email verified?}
    C -->|No| V[Verify email]
    C -->|Yes| D{User active?}
    D -->|No| X[Blocked]
    D -->|Yes| E{must_change_password?}
    E -->|Yes| F[/force-change-password]
    F --> G[Submit current + new password]
    G --> H[Clear must_change_password]
    H --> I[Dashboard]
    E -->|No| I
```

### 2. Member directory: search, filter, export

```mermaid
flowchart LR
    UI[members/index.tsx] -->|GET filters| MC[MemberController@index]
    MC --> SS[MemberSearchService]
    SS --> VIS[visibleTo scope + privacy payload]
    VIS --> UI

    UI -->|GET filters / ids| EX[MemberExportController]
    EX --> ES[MemberExportService]
    ES --> XLSX[XLSX / CSV download]
```

Directory features include:

- Text and filters (district, club, type, status, classification, occupation, incomplete, archived)
- Optional **show all** (`per_page=all`)
- Checkbox selection and **export selected** (`ids[]`)
- Permission: `members.export`

### 3. Create login from member (super admin only)

```mermaid
flowchart TD
    SA[Super admin on Members index / show] --> DL[Create login dialog]
    DL --> E{Member has email?}
    E -->|Yes| Prefill[Prefill email]
    E -->|No| Enter[Enter email<br/>also saved as member contact]
    Prefill --> OTP[Set one-time password]
    Enter --> OTP
    OTP --> POST[POST members/id/create-login]
    POST --> ACT[CreateUserFromMemberAction]
    ACT --> U[User: member role<br/>member_id / club_id / district_id<br/>must_change_password = true]
    U --> FC[First login → force change password]
```

### 4. Member photo

```mermaid
flowchart LR
    Show[Member show] -->|POST photo| Store[MemberPhotoController@store]
    Store --> Up[UploadMemberPhotoAction]
    Up --> Disk[(local disk<br/>members/id/photos/name.ext)]
    Show -->|GET photo| Serve[MemberPhotoController@show]
    Serve --> Priv[Privacy check]
    Priv --> Disk
```

Filenames use a slug of the member’s name (for example `omega-chikomo.jpg`).

### 5. Membership card and profile document

Client-side only (no server PDF route):

- **Membership card** — branded card preview; Print / Download PNG (`html-to-image`)
- **Export profile** — A4-style profile document; Print / Save PDF / Download PNG

```mermaid
flowchart TD
    Show[Member show] --> Card[MembershipCardDialog]
    Show --> Doc[MemberProfileDocumentDialog]
    Card --> PNG1[PNG via html-to-image]
    Card --> Print1[Browser print]
    Doc --> PNG2[PNG via html-to-image]
    Doc --> Print2[Browser print / Save as PDF]
```

### 6. Member Excel import

```mermaid
flowchart TD
    A[Upload spreadsheet] --> B[Preview + duplicate strategy]
    B --> C[Confirm import batch]
    C --> D[Queue ProcessMemberImport]
    D --> E[Create / update members]
    E --> F[Import batch status + errors UI]
```

Requires a running queue worker (`composer run dev` includes `queue:listen`).

---

## Getting started

### Prerequisites

- PHP 8.2+
- Composer
- Node.js 18+ (and npm)
- SQLite (default) or another database configured in `.env`

### Install

```bash
cp .env.example .env
composer install
php artisan key:generate
php artisan migrate --seed
npm install
```

Seeding creates District 9210, Club Harare Dawn, roles/permissions, and admin users (see `AdminUserSeeder`).

### Run locally

```bash
composer run dev
```

This starts:

1. `php artisan serve`
2. `php artisan queue:listen --tries=1` (needed for imports)
3. `npm run dev` (Vite)

Then open the URL shown by Artisan (typically `http://127.0.0.1:8000`).

---

## Useful commands

```bash
# Tests
php artisan test

# Production front-end build
npm run build

# PHP style
./vendor/bin/pint

# Fresh database
php artisan migrate:fresh --seed
```

---

## Configuration notes

| Setting | Meaning |
| --- | --- |
| `HDRD_ALLOW_PUBLIC_REGISTRATION` | When false (default), public self-registration is disabled (`config/hdrd.php`) |
| `FILESYSTEM_DISK` | Member photos/documents use the `local` (private) disk by default |
| Queue connection | Must be able to run workers for Excel import confirmation |

---

## Further reading

Design specs and implementation plans:

- `docs/superpowers/specs/2026-07-17-auth-spatie-rbac-design.md`
- `docs/superpowers/specs/2026-07-17-membership-card-export-design.md`
- `docs/superpowers/specs/2026-07-17-rotary-harare-dawn-landing-design.md`

---

## License

Application code follows the project’s repository license. Rotary marks and branding belong to Rotary International / the local club and are used for club administration purposes.
