# गाँव रोज़गार (Gaon Rozgar) — Technical Documentation

> **Version:** 0.2.0 | **Last Updated:** June 2025

---

## 📖 Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Authentication System](#2-authentication-system)
3. [API Reference](#3-api-reference)
4. [Database Design](#4-database-design)
5. [State Management](#5-state-management)
6. [Component Architecture](#6-component-architecture)
7. [Styling & Design System](#7-styling--design-system)
8. [Location Data System](#8-location-data-system)
9. [Skill System](#9-skill-system)
10. [File Upload System](#10-file-upload-system)
11. [Security Considerations](#11-security-considerations)
12. [Admin System](#12-admin-system)
13. [Troubleshooting](#13-troubleshooting)

---

## 1. Architecture Overview

### Technology Stack
```
┌─────────────────────────────────────────────┐
│                   Client                     │
│  ┌─────────────┐  ┌──────────────────────┐  │
│  │  Next.js 16  │  │  React 19 + TS 5    │  │
│  │  App Router  │  │  Framer Motion       │  │
│  └──────┬──────┘  └──────────┬───────────┘  │
│         │                    │               │
│  ┌──────┴────────────────────┴───────────┐  │
│  │       Zustand (Auth State)            │  │
│  │       TanStack Query (Server State)   │  │
│  └──────────────┬───────────────────────┘  │
└─────────────────┼──────────────────────────┘
                  │ REST API
┌─────────────────┼──────────────────────────┐
│                 │       Server              │
│  ┌──────────────┴───────────────────────┐  │
│  │       Next.js API Routes             │  │
│  │  /api/auth/*  /api/workers/*         │  │
│  │  /api/farmers/*  /api/work-requests/* │  │
│  └──────────────┬───────────────────────┘  │
│  ┌──────────────┴───────────────────────┐  │
│  │          Prisma ORM                  │  │
│  └──────────────┬───────────────────────┘  │
│  ┌──────────────┴───────────────────────┐  │
│  │          SQLite (dev.db)             │  │
│  └──────────────────────────────────────┘  │
└─────────────────────────────────────────────┘
```

### Single Page Application (SPA)
This project uses Next.js as a **single-page application**. All views are managed through a state-based routing system in `src/app/page.tsx`:

```typescript
type ViewType = 'home' | 'login' | 'register-select' | 'worker-register' 
  | 'farmer-register' | 'admin-register' | 'profile' 
  | 'farmer-profile' | 'dashboard'
```

No Next.js file-based routing is used for pages — only API routes use the file-based system.

---

## 2. Authentication System

### Login Flow
```
User selects role tab (worker/farmer/admin)
    ↓
Enters email + password
    ↓
POST /api/auth/login { email, password, role }
    ↓
Server validates:
  1. Email exists?
  2. User role matches selected tab?
  3. User is active?
  4. Password correct?
    ↓
Returns: { user, profile } or error with role mismatch
    ↓
Client stores in localStorage (vjp_user, vjp_profile)
    ↓
Zustand store updated → isAuthenticated = true
    ↓
Navigate to Dashboard
```

### Registration Flow
```
User selects registration type
    ↓
Fills form (Worker: skills+rates+bio, Farmer: farm+type, Admin: email-only)
    ↓
POST /api/auth/register { ...all fields }
    ↓
Server validates:
  1. Required fields present?
  2. Email format valid?
  3. Password >= 6 chars?
  4. Phone = 10 digits?
  5. Email unique?
  6. Phone unique?
  7. Admin email whitelisted? (if role=admin)
    ↓
Creates: User + Worker/Farmer profile + Skills
    ↓
Auto-login and redirect to Dashboard
```

### Role-Based Login Security
The login system enforces that users can ONLY login through their registered role tab:

```typescript
// Server-side check in /api/auth/login
if (user.role !== role) {
  return error: "यह खाता किसान का है। कृपया किसान लॉगिन से लॉगिन करें।"
}
```

If a worker tries to login from the farmer tab:
1. Server returns error with `userRole: 'worker'`
2. Client auto-switches to the correct tab
3. Error message shown in Hindi

### Session Management
```typescript
// Zustand store with localStorage persistence
interface AuthState {
  user: User | null
  profile: WorkerProfile | FarmerProfile | null
  isAuthenticated: boolean
  _hasHydrated: boolean  // SSR hydration guard
}
```

**Hydration Pattern** (avoids Next.js SSR mismatch):
```typescript
useEffect(() => { hydrate() }, [hydrate])
```
- Server renders with `null` state
- Client hydrates from localStorage on mount
- `_hasHydrated` flag prevents flash of wrong state

---

## 3. API Reference

### 3.1 Authentication APIs

#### POST /api/auth/login
Login with role-based validation.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "role": "worker"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "clxxx...",
      "email": "user@example.com",
      "firstName": "राम",
      "lastName": "कुमार",
      "gender": "male",
      "age": 25,
      "phone": "9876543210",
      "role": "worker",
      "profilePhoto": "/uploads/xxx.jpg",
      "isActive": true
    },
    "profile": {
      "id": "clxxx...",
      "hourlyRate": 200,
      "dailyRate": 1500,
      "bio": "10 साल का अनुभव",
      "experience": "10 years",
      "state": "Bihar",
      "district": "Patna",
      "block": "Danapur",
      "village": "Rampur",
      "wardNo": "5",
      "pincode": "800001",
      "isAvailable": true,
      "skills": [...]
    }
  }
}
```

**Error Responses:**
| Status | Code | Description |
|--------|------|-------------|
| 400 | VALIDATION | Missing email/password/role |
| 401 | INVALID_CREDENTIALS | Wrong email or password |
| 403 | ROLE_MISMATCH | User role doesn't match login tab |
| 403 | INACTIVE | Account deactivated |
| 500 | SERVER_ERROR | Internal server error |

#### POST /api/auth/register
Register a new user.

**Request Body (Worker):**
```json
{
  "email": "worker@example.com",
  "password": "pass123",
  "confirmPassword": "pass123",
  "firstName": "राम",
  "lastName": "कुमार",
  "gender": "male",
  "age": "25",
  "phone": "9876543210",
  "role": "worker",
  "hourlyRate": "200",
  "dailyRate": "1500",
  "bio": "राज मिस्त्री",
  "experience": "10 years",
  "state": "Bihar",
  "district": "Patna",
  "block": "Danapur",
  "village": "Rampur",
  "wardNo": "5",
  "pincode": "800001",
  "isAvailable": true,
  "skills": [
    { "nameHindi": "राज मिस्त्री", "nameEnglish": "Masonry", "category": "construction" }
  ]
}
```

**Validation Error Codes:**
| Code | Field | Message |
|------|-------|---------|
| VALIDATION_FAILED | firstName | पहला नाम आवश्यक है |
| VALIDATION_FAILED | email | मान्य ईमेल आवश्यक है |
| VALIDATION_FAILED | password | पासवर्ड कम से कम 6 अक्षरों का होना चाहिए |
| VALIDATION_FAILED | confirmPassword | पासवर्ड मेल नहीं खाते |
| VALIDATION_FAILED | phone | फ़ोन नंबर ठीक 10 अंकों का होना चाहिए |
| VALIDATION_FAILED | pincode | पिन कोड ठीक 6 अंकों का होना चाहिए |
| EMAIL_EXISTS | email | यह ईमेल पहले से पंजीकृत है |
| PHONE_EXISTS | phone | यह फ़ोन नंबर पहले से पंजीकृत है |
| ADMIN_NOT_AUTHORIZED | email | एडमिन ईमेल अधिकृत नहीं |

---

### 3.2 Worker APIs

#### GET /api/workers
List workers with comprehensive filtering.

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| page | int | 1 | Page number |
| limit | int | 12 | Items per page (max 50) |
| state | string | - | Filter by state |
| district | string | - | Filter by district |
| block | string | - | Filter by block |
| village | string | - | Filter by village |
| wardNo | string | - | Filter by ward number |
| skill | string | - | Filter by skill name (Hindi or English) |
| gender | string | - | Filter by gender (male/female) |
| minRate | int | - | Minimum hourly/daily rate |
| maxRate | int | - | Maximum hourly/daily rate |
| search | string | - | Search across name, location, bio, skills |
| available | bool | false | Only show available workers |

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "clxxx...",
      "hourlyRate": 200,
      "dailyRate": 1500,
      "bio": "राज मिस्त्री",
      "state": "Bihar",
      "district": "Patna",
      "block": "Danapur",
      "isAvailable": true,
      "user": {
        "firstName": "राम",
        "lastName": "कुमार",
        "gender": "male",
        "age": 25,
        "profilePhoto": "/uploads/xxx.jpg",
        "isActive": true
        // phone is HIDDEN in listing
      },
      "skills": [
        {
          "skill": {
            "nameHindi": "राज मिस्त्री",
            "nameEnglish": "Masonry",
            "category": "construction"
          }
        }
      ]
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 12,
    "total": 45,
    "totalPages": 4
  }
}
```

> **Note:** Phone numbers are hidden in public listings for privacy.

#### GET /api/workers/:id
Get complete worker profile including phone number.

---

### 3.3 Farmer APIs

#### GET /api/farmers
List farmers with filtering.

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| page | int | 1 | Page number |
| limit | int | 12 | Items per page (max 50) |
| state | string | - | Filter by state |
| district | string | - | Filter by district |
| block | string | - | Filter by block |
| village | string | - | Filter by village |
| wardNo | string | - | Filter by ward number |
| farmType | string | - | Filter by farm type |
| search | string | - | Search across name, farm, location |

---

### 3.4 Work Request APIs

#### POST /api/work-requests
Create a new work request.

**Request Body:**
```json
{
  "senderId": "user_id_of_sender",
  "farmerId": "farmer_profile_id",
  "workerId": null,
  "title": "मजदूर चाहिए खेती के लिए",
  "description": "धान की रोपाई के लिए 5 मजदूर चाहिए",
  "workType": "farming",
  "proposedWage": "500/दिन",
  "location": "Bihar, Patna, Danapur",
  "senderName": "सुरेश कुमार",
  "senderPhone": "9876543210"
}
```

#### GET /api/work-requests?userId=xxx&type=sent
List work requests for a user.

**Types:** `sent`, `received`, `all`

---

### 3.5 Utility APIs

#### GET /api/stats
Platform statistics dashboard data.

**Response includes:**
- `totalWorkers` — Active worker count
- `totalFarmers` — Active farmer count
- `availableWorkers` — Currently available workers
- `totalUsers` — All active users
- `statesCovered` — Number of states with users
- `skillCount` — Total skills in database
- `maleWorkers` / `femaleWorkers` — Gender breakdown
- `skillCategories` — Skills grouped by category
- `recentUsers` — Last 20 registered users
- `topStates` — Top 10 states by user count

#### POST /api/upload
Upload profile photo.

**Form Data:** `file` (multipart/form-data)
- Max size: 5MB
- Allowed types: JPG, JPEG, PNG, WebP, GIF
- Stored in: `public/uploads/`
- Filename: `{timestamp}-{random}.{ext}`

#### GET /api/locations?type=states
Get location hierarchy data.
- `type=states` — All states
- `state=X&district=Y` — Blocks in a district

#### GET /api/skills
Get all skills grouped by category (8 categories, 100+ skills).

---

## 4. Database Design

### Entity Relationship Diagram
```
┌──────────────┐     1:1     ┌──────────────┐
│    User      │────────────►│   Worker     │
│              │             │              │
│ id           │             │ id           │
│ email        │     1:1     │ userId       │
│ password     │────────────►│ hourlyRate   │
│ firstName    │             │ dailyRate    │
│ lastName     │             │ bio          │
│ gender       │             │ experience   │
│ age          │             │ state        │
│ phone        │             │ district     │
│ role         │             │ block        │
│ profilePhoto │             │ village      │
│ isActive     │             │ wardNo       │
└──────┬───────┘             │ pincode      │
       │                     │ isAvailable  │
       │ 1:1                 └──────┬───────┘
       │                            │
       │                     ┌──────┴───────┐
       │                     │ WorkerSkill  │
       │                     │              │
       │                     │ workerId     │
       │                     │ skillId      │
       │                     └──────┬───────┘
       │                            │
       │                     ┌──────┴───────┐
       │                     │    Skill     │
       │                     │              │
       │                     │ nameHindi    │
       │                     │ nameEnglish  │
       │                     │ category     │
       │                     └──────────────┘
       │
       │ 1:1                 ┌──────────────┐
       ├────────────────────►│   Farmer     │
       │                     │              │
       │                     │ farmName     │
       │                     │ farmType     │
       │                     │ state        │
       │                     │ district     │
       │                     │ block        │
       │                     │ village      │
       │                     │ wardNo       │
       │                     │ pincode      │
       │                     └──────────────┘
       │
       │ 1:M                 ┌──────────────┐
       ├────────────────────►│ WorkRequest  │
       │                     │              │
       └────────────────────►│ senderId     │
                            │ receiverId   │
                            │ title        │
                            │ status       │
                            │ workType     │
                            │ proposedWage │
                            └──────────────┘

┌──────────────┐
│ AdminEmail   │
│              │
│ email        │  ← Whitelist for admin registration
│ addedBy      │
│ isActive     │
└──────────────┘
```

### User Roles
| Role | Description | Has Profile |
|------|-------------|-------------|
| `worker` | मजदूर (Skilled labor) | Worker profile with skills |
| `farmer` | किसान (Farmer) | Farmer profile with farm details |
| `admin` | एडमिन (Administrator) | No profile (just User record) |

---

## 5. State Management

### Zustand Auth Store
```typescript
// Location: src/store/auth-store.ts
interface AuthState {
  user: User | null                    // Current logged-in user
  profile: WorkerProfile | FarmerProfile | null  // Role-specific profile
  isAuthenticated: boolean             // Login status
  _hasHydrated: boolean               // SSR hydration guard
  
  login(user, profile)                 // Login and persist
  logout()                             // Clear state and localStorage
  hydrate()                            // Restore from localStorage
  setUser(user)                        // Update user only
  setProfile(profile)                  // Update profile only
}
```

### localStorage Keys
| Key | Contents |
|-----|----------|
| `vjp_user` | JSON serialized User object |
| `vjp_profile` | JSON serialized Worker/Farmer profile |

### Hydration Strategy
To prevent Next.js hydration mismatch:
1. Server always renders with `null` state
2. Client calls `hydrate()` on first mount via `useEffect`
3. `_hasHydrated` flag prevents conditional rendering before hydration

---

## 6. Component Architecture

### View Components (src/components/portal/)
```
page.tsx (Main Router)
├── HomeView.tsx          → Worker/Farmer search with tabs & filters
├── LoginView.tsx         → 3-tab login (Worker/Farmer/Admin)
├── RegisterSelectView.tsx → Choose registration type
├── WorkerRegisterView.tsx → Worker form with skills picker
├── FarmerRegisterView.tsx → Farmer form with farm details
├── AdminRegisterView.tsx  → Admin email-based registration
├── WorkerProfileView.tsx  → Worker detail page
├── FarmerProfileView.tsx  → Farmer detail page (login-gated)
└── DashboardView.tsx      → Admin/User dashboard
```

### UI Components (src/components/ui/)
45+ shadcn/ui components in New York style:
- Button, Card, Dialog, Select, Input, Label, Badge, Tabs
- Sheet, Drawer, Toast, Alert, Progress, Skeleton
- Table, Calendar, Command, Popover, Tooltip, etc.

### Layout Structure
```
page.tsx
├── <header> — Sticky navbar with logo, nav links, theme toggle
│   ├── Logo + Title
│   ├── Desktop Nav (hidden on mobile)
│   ├── User info + Logout (when authenticated)
│   ├── Login/Register buttons (when not authenticated)
│   ├── Theme Toggle
│   └── Mobile Sheet Menu
├── <main> — AnimatePresence wrapper for view transitions
│   └── <motion.div> — Animated view container
└── <footer> — Sticky footer with links and info
```

---

## 7. Styling & Design System

### Color Palette
| Role | Primary Gradient | Accent |
|------|-----------------|--------|
| Worker | emerald-500 → teal-600 | Emerald |
| Farmer | amber-500 → orange-600 | Amber |
| Admin | emerald-600 (shared) | Green |
| Portal | emerald-600 → green-600 | Emerald |

### Glassmorphism Design
Used in WorkerCard and FarmerCard components:
```css
.glass-card {
  backdrop-filter: blur(12px);       /* backdrop-blur-md */
  background: rgba(255,255,255,0.15); /* bg-white/15 dark:bg-white/10 */
  border: 1px solid rgba(255,255,255,0.2); /* border-white/20 */
  box-shadow: 0 8px 32px rgba(0,0,0,0.1);
}
```

### Dark Mode
- Uses `next-themes` with system detection
- Toggle button in header
- CSS class-based: `dark:` prefix on all color utilities

### Responsive Breakpoints
| Breakpoint | Width | Target |
|-----------|-------|--------|
| Default | 0px+ | Mobile |
| `sm` | 640px+ | Large mobile |
| `md` | 768px+ | Tablet |
| `lg` | 1024px+ | Desktop |
| `xl` | 1280px+ | Large desktop |

---

## 8. Location Data System

### Data Structure
```typescript
interface LocationData {
  name: string              // State name
  districts: {
    name: string            // District name
    blocks: string[]        // Block names
  }[]
}
```

### Coverage
- **28+ states** of India
- **200+ districts**
- **900+ blocks**
- **Special coverage:** All 38 Bihar districts with complete blocks

### Cascading Filter Flow
```
State dropdown → District dropdown → Block dropdown → Village (text) → Ward (text)
```

### File: `src/lib/data/locations.ts`
Static data, no API call needed for location dropdowns.

---

## 9. Skill System

### Categories (8 total)
| ID | Hindi | English | Skill Count |
|----|-------|---------|-------------|
| farming | खेती कौशल | Farming | 20 |
| construction | निर्माण कौशल | Construction | 20 |
| labor | मजदूरी कौशल | Labor | 15 |
| daily_needs | रोज़मर्रा कौशल | Daily Needs | 16 |
| driving | चालक/परिवहन | Driving/Transport | 15 |
| artisan | कलाकार/शिल्प | Artisan/Craft | 15 |
| technology | तकनीक | Technology | 15 |
| service | सेवा कौशल | Service | 18 |

### Skill Storage
Skills are stored in two places:
1. **Static data** (`src/lib/data/skills.ts`) — Used for registration form skill picker
2. **Database** (`Skill` model) — Created on-demand during registration via `upsert`

### Skill Assignment to Worker
```typescript
// During worker registration
for (const skillName of skills) {
  const skill = await db.skill.upsert({
    where: { nameEnglish_nameHindi: { nameEnglish, nameHindi } },
    create: { nameHindi, nameEnglish, category },
    update: {},
  })
  await db.workerSkill.create({ data: { workerId, skillId: skill.id } })
}
```

---

## 10. File Upload System

### Configuration
| Setting | Value |
|---------|-------|
| Upload Directory | `public/uploads/` |
| Max File Size | 5 MB |
| Allowed Types | JPG, JPEG, PNG, WebP, GIF |
| Naming | `{timestamp}-{random6}.{ext}` |
| Storage | Local filesystem |

### Upload Flow
```
1. User selects image in registration form
2. Image preview shown in form
3. On submit: POST /api/upload (FormData)
4. Server validates type + size
5. Server saves to public/uploads/
6. Server returns URL: /uploads/{filename}
7. URL stored in User.profilePhoto
```

---

## 11. Security Considerations

### Implemented
1. **Role-based login** — Users can only login through their correct role
2. **Password hashing** — bcrypt with 10 salt rounds
3. **Admin whitelist** — Only pre-approved emails can register as admin
4. **Input validation** — Server-side validation for all inputs
5. **Phone privacy** — Hidden in public worker/farmer listings
6. **File validation** — Type whitelist + size limit
7. **Active user filter** — All public APIs filter by `isActive: true`
8. **No SQL injection** — Prisma ORM uses parameterized queries
9. **Unique constraints** — Email + phone uniqueness enforced by database

### Recommendations for Production
1. Add rate limiting to login/register endpoints
2. Implement email verification on registration
3. Add CSRF protection
4. Implement session expiration
5. Add IP-based blocking for failed login attempts
6. Use environment variables for super admin email
7. Add CAPTCHA to registration forms
8. Implement proper JWT or session-based auth (replace localStorage)

---

## 12. Admin System

### Super Admin
- **Email:** `naveen.python143@gmail.com` (configurable in code)
- **Auto-bootstrap:** First registration with this email auto-creates AdminEmail entry
- **Capabilities:** Full dashboard, user management, add/remove admin emails

### Admin Registration Flow
```
1. User selects Admin registration
2. Enters email
3. Server checks AdminEmail table:
   a. If email = SUPER_ADMIN → Auto-approve
   b. If email in AdminEmail with isActive=true → Approve
   c. Otherwise → Reject with error
4. On approval: Create User with role='admin'
```

### Admin Dashboard Features
- Total users, workers, farmers count
- Available workers count
- State-wise distribution chart
- Gender distribution (male/female workers)
- Skill category breakdown
- Recent 20 registrations
- Top 10 states by user count

---

## 13. Troubleshooting

### Common Issues

| Issue | Solution |
|-------|----------|
| Hydration mismatch error | Ensure `hydrate()` is called in `useEffect`, not during render |
| Database not found | Run `bun run db:push` to create the SQLite database |
| Login not working | Check email/password, verify user role matches login tab |
| Admin registration blocked | Email must be in AdminEmail table (or super admin email) |
| Profile photo not showing | Ensure `public/uploads/` directory exists and has write permission |
| Phone showing in listing | This is expected — phone is only hidden in worker/farmer LIST endpoints |
| Skills not loading | Check `src/lib/data/skills.ts` has data, or seed via `/api/seed` |
| Blocks not showing for district | Check `src/lib/data/locations.ts` for the specific state/district |
| Dark mode not working | Ensure `ThemeProvider` wraps the app in `layout.tsx` |
| Build failing | Check TypeScript errors with `bun run lint`, fix before building |

### Development Tips
1. Use `bun run dev` — starts server with logs written to `dev.log`
2. Use `bun run lint` — catches TypeScript and Next.js rule violations
3. SQLite file is at `prisma/dev.db` — can be inspected with DB Browser for SQLite
4. To reset database: `bun run db:push` (schema only) or delete `dev.db` and re-push
5. All console errors are logged — check `dev.log` for server-side errors

---

*Documentation maintained by Gaon Rozgar Team*
