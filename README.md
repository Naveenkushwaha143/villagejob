<div align="center">

# 🌾 गाँव रोज़गार (Gaon Rozgar)

### Village Job Portal — गाँव रोज़गार पोर्टल

**Connect rural India with opportunities. Find skilled workers and farmers in your village.**

भारत भर के ग्रामीण कारीगरों और किसानों को जोड़ रहे हैं। अपने खेती और निर्माण के काम के लिए विश्वसनीय स्थानीय प्रतिभा खोजें।

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?logo=tailwindcss)](https://tailwindcss.com/)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-New_York-18181B)](https://ui.shadcn.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

**English** | [हिन्दी](#हिन्दी-README)

</div>

---

## 📸 Screenshots

| Home Page | Worker Search | Farmer Search |
|-----------|--------------|---------------|
| Browse workers and farmers | Filter by skill, location, rate | Find farmers by region |

| Registration | Login | Dashboard |
|-------------|-------|-----------|
| Worker, Farmer, Admin registration | Role-based login | Admin & user dashboards |

---

## ✨ Features

### 👷 For Workers (मजदूर)
- **Easy Registration** — Register with skills, rates, location, and experience
- **100+ Skills** — Farming, Construction, Labor, Driving, Technology, Artisan, Services & more
- **Availability Toggle** — Mark yourself available or unavailable
- **Profile Page** — Detailed profile with skills, bio, and contact info
- **Glassmorphism Design** — Beautiful modern card UI with gradient borders

### 🌾 For Farmers (किसान)
- **Quick Registration** — Register with farm details, type, and location
- **Farm Categories** — Crop farming, dairy, poultry, horticulture, organic, etc.
- **Profile Page** — Detailed profile with farm name, type, and location
- **Find Workers** — Search and hire skilled workers for farm work

### 🛡️ For Admins (एडमिन)
- **Role-Based Login** — Workers, Farmers, and Admins have separate login tabs
- **Admin Dashboard** — User management, stats, and overview
- **Super Admin Control** — Only authorized emails can register as admin
- **Email Whitelist** — Super admin can add/remove authorized admin emails
- **User Statistics** — State-wise distribution, gender stats, skill categories

### 🔐 Security & Auth
- **Role-Based Login** — Users can only login through their correct role tab (worker/farmer/admin)
- **Password Hashing** — bcryptjs for secure password storage
- **Email Validation** — Duplicate email/phone prevention
- **Admin Authorization** — Admin registration restricted to pre-approved emails only

### 🎨 UI/UX
- **Hindi Interface** — Complete Hindi UI for rural accessibility
- **Dark Mode** — System-aware dark/light theme with toggle
- **Responsive Design** — Mobile-first, works on all screen sizes
- **Glassmorphism Cards** — Modern glass-effect cards with gradient borders
- **Smooth Animations** — Framer Motion page transitions
- **Toast Notifications** — Real-time feedback for user actions
- **Login Success Popup** — Animated success popup with auto-redirect

### 🌍 Location Coverage
- **All Indian States** — 28+ states with districts and blocks
- **Cascading Filters** — State → District → Block → Village → Ward
- **Deep Bihar Coverage** — All 38 districts with complete block lists
- **900+ Locations** — Comprehensive block-level data

---

## 🛠️ Tech Stack

| Technology | Purpose |
|-----------|---------|
| **Next.js 16** | React framework with App Router |
| **TypeScript 5** | Type-safe development |
| **Tailwind CSS 4** | Utility-first CSS framework |
| **shadcn/ui** | Component library (New York style) |
| **Prisma ORM** | Database management |
| **SQLite** | Lightweight database |
| **Zustand** | Client-side state management |
| **Framer Motion** | Animations and transitions |
| **Lucide Icons** | Icon library |
| **next-themes** | Dark/light theme support |
| **bcryptjs** | Password hashing |
| **sonner** | Toast notifications |

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) >= 18
- [Bun](https://bun.sh/) (recommended) or npm/yarn
- Git

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/your-username/gaon-rozgar.git
cd gaon-rozgar

# 2. Install dependencies
bun install
# or: npm install

# 3. Set up environment variables
cp .env.example .env.local

# 4. Initialize database
bun run db:push
# or: npx prisma db push

# 5. (Optional) Seed database with skills and sample data
# Visit /api/seed in your browser after starting the dev server

# 6. Start development server
bun run dev
# or: npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

Create a `.env.local` file in the project root:

```env
# Database (SQLite - default)
DATABASE_URL="file:./dev.db"

# Super Admin Email (first admin account)
SUPER_ADMIN_EMAIL="your-email@example.com"
```

---

## 📁 Project Structure

```
gaon-rozgar/
├── prisma/
│   ├── schema.prisma          # Database schema (7 models)
│   └── dev.db                 # SQLite database file
├── public/
│   └── uploads/               # User uploaded profile photos
├── src/
│   ├── app/
│   │   ├── layout.tsx         # Root layout with theme provider
│   │   ├── page.tsx           # Main SPA orchestrator
│   │   ├── globals.css        # Global styles + glassmorphism
│   │   └── api/
│   │       ├── auth/
│   │       │   ├── login/route.ts       # POST: Login with role validation
│   │       │   ├── register/route.ts    # POST: Register worker/farmer/admin
│   │       │   ├── session/route.ts     # GET: Session check
│   │       │   └── [id]/route.ts        # User operations
│   │       ├── workers/
│   │       │   ├── route.ts             # GET: List workers with filters
│   │       │   └── [id]/route.ts        # GET: Single worker details
│   │       ├── farmers/
│   │       │   ├── route.ts             # GET: List farmers with filters
│   │       │   └── [id]/route.ts        # GET: Single farmer details
│   │       ├── work-requests/route.ts   # POST/GET: Work requests
│   │       ├── stats/route.ts           # GET: Platform statistics
│   │       ├── skills/route.ts          # GET: All skills + categories
│   │       ├── locations/route.ts       # GET: States/districts/blocks
│   │       ├── upload/route.ts          # POST: Profile photo upload
│   │       └── admin/emails/route.ts    # GET/POST: Admin email management
│   ├── components/
│   │   ├── portal/
│   │   │   ├── HomeView.tsx            # Main page with worker/farmer search
│   │   │   ├── LoginView.tsx           # Role-based login form
│   │   │   ├── RegisterSelectView.tsx  # Registration role selection
│   │   │   ├── WorkerRegisterView.tsx  # Worker registration form
│   │   │   ├── FarmerRegisterView.tsx  # Farmer registration form
│   │   │   ├── AdminRegisterView.tsx   # Admin registration form
│   │   │   ├── WorkerProfileView.tsx   # Worker profile detail page
│   │   │   ├── FarmerProfileView.tsx   # Farmer profile detail page
│   │   │   └── DashboardView.tsx       # Admin & user dashboard
│   │   └── ui/                         # shadcn/ui components (45+)
│   ├── store/
│   │   └── auth-store.ts              # Zustand auth state management
│   ├── hooks/
│   │   ├── use-toast.ts               # Toast notification hook
│   │   └── use-mobile.ts              # Mobile detection hook
│   └── lib/
│       ├── db.ts                      # Prisma client singleton
│       ├── utils.ts                   # Utility functions (cn helper)
│       └── data/
│           ├── skills.ts              # 100+ skills across 8 categories
│           └── locations.ts           # 28+ states, 200+ districts, 900+ blocks
├── package.json
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── README.md
├── DOCS.md
└── requirements.txt
```

---

## 📊 Database Schema

### Models (7 tables)

| Model | Description |
|-------|-------------|
| **User** | Base user with email, phone, role, profile photo |
| **Worker** | Worker profile with skills, rates, bio, location |
| **Farmer** | Farmer profile with farm name, type, location |
| **Skill** | Skill definitions (Hindi + English) across 8 categories |
| **WorkerSkill** | Many-to-many: Workers ↔ Skills |
| **AdminEmail** | Whitelisted admin emails for admin registration |
| **WorkRequest** | Work requests between farmers and workers |

### Key Relationships

```
User ──1:1──► Worker ──M:N──► Skill
User ──1:1──► Farmer
User ──1:M──► WorkRequest (sent)
User ──1:M──► WorkRequest (received)
```

---

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/login` | Login with email, password, and role |
| `POST` | `/api/auth/register` | Register as worker, farmer, or admin |
| `GET` | `/api/auth/session` | Check current session |

### Workers
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/workers` | List workers with filters (state, district, block, skill, gender, rate, availability, search) |
| `GET` | `/api/workers/:id` | Get single worker details with skills |

### Farmers
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/farmers` | List farmers with filters (state, district, block, farmType, search) |
| `GET` | `/api/farmers/:id` | Get single farmer details |

### Work Requests
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/work-requests` | Create a new work request |
| `GET` | `/api/work-requests?userId=&type=` | List work requests (sent/received/all) |

### Data & Stats
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/stats` | Platform statistics (counts, distributions, recent users) |
| `GET` | `/api/skills` | All skills grouped by category |
| `GET` | `/api/locations?type=states` | Location hierarchy data |
| `POST` | `/api/upload` | Upload profile photo (max 5MB, image only) |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/admin/emails` | List whitelisted admin emails |
| `POST` | `/api/admin/emails` | Add new admin email |
| `DELETE` | `/api/admin/emails` | Remove admin email |

---

## 🧪 Available Scripts

```bash
# Development
bun run dev           # Start dev server on port 3000

# Database
bun run db:push       # Push schema changes to database
bun run db:generate   # Generate Prisma client
bun run db:migrate    # Run database migrations
bun run db:reset      # Reset database (destroys all data!)

# Quality
bun run lint          # Run ESLint
```

---

## 🌐 Skill Categories

| Category (Hindi) | Category (English) | Examples |
|------------------|-------------------|----------|
| खेती कौशल | Farming / Agriculture | किसानी, सिंचाई, बुवाई, कटाई |
| निर्माण कौशल | Construction | राज मिस्त्री, प्लंबर, बिजली मिस्त्री, बढ़ई |
| मजदूरी कौशल | Labor | भारी मजदूरी, खनन, ढुलाई |
| रोज़मर्रा कौशल | Daily Needs | नाई, दर्जी, रसोइया, ब्यूटीशियन |
| चालक/परिवहन | Driving / Transport | ट्रक, ऑटो, ट्रैक्टर, JCB |
| कलाकार/शिल्प | Artisan / Craft | कुम्हार, बुनाई, मूर्ति बनाना |
| तकनीक | Technology | मोबाइल रिपेयरिंग, AC, सोलर पैनल |
| सेवा कौशल | Service | सफाई, गार्ड, फोटोग्राफी, ट्यूशन |

**Total: 100+ skills across 8 categories**

---

## 👥 User Roles

### 🏗️ Super Admin
- **Email:** `naveen.python143@gmail.com` (configurable in register route)
- **Access:** Full admin dashboard, user management, admin email whitelist
- **Bootstrap:** First registration auto-creates the super admin entry

### 🛡️ Admin
- **Registration:** Must be pre-approved via AdminEmail whitelist
- **Access:** Admin dashboard with statistics and user management
- **Limitation:** Cannot add other admins (super admin only)

### 👷 Worker (मजदूर)
- **Registration:** Open to all — skills, rates, bio, location
- **Features:** Profile card, availability toggle, skill badges
- **Discoverable:** Listed in worker search with filters

### 🌾 Farmer (किसान)
- **Registration:** Open to all — farm details, type, location
- **Features:** Profile card, farm type badges, hire workers
- **Discoverable:** Listed in farmer search with filters

---

## 🔒 Security Features

1. **Role-Based Login Validation** — Workers cannot login as farmers or admins and vice versa
2. **Admin Email Whitelist** — Only pre-approved emails can register as admin
3. **Password Hashing** — All passwords stored using bcrypt (10 salt rounds)
4. **Input Validation** — Server-side validation for all API inputs
5. **Phone Privacy** — Phone numbers hidden in public listings
6. **File Upload Security** — Type validation (JPG/PNG/WebP/GIF) + 5MB size limit
7. **Active User Filter** — All public APIs only return active users

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Development Guidelines
- Use TypeScript for all new files
- Follow the existing code style (ESLint configured)
- Use shadcn/ui components for UI elements
- Write Hindi text for user-facing strings
- Test responsive design on mobile and desktop

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgements

- [Next.js](https://nextjs.org/) — React Framework
- [Prisma](https://www.prisma.io/) — Database ORM
- [shadcn/ui](https://ui.shadcn.com/) — UI Components
- [Tailwind CSS](https://tailwindcss.com/) — CSS Framework
- [Lucide](https://lucide.dev/) — Icons
- [Framer Motion](https://www.framer.com/motion/) — Animations

---

<div align="center">

**गाँवों को अवसरों से जोड़ रहे हैं**
*Connecting villages with opportunities*

Made with ❤️ for Rural India

</div>

---

## हिन्दी README

### 🌾 गाँव रोज़गार क्या है?

गाँव रोज़गार एक मुफ्त वेब पोर्टल है जो भारत के ग्रामीण क्षेत्रों के मजदूरों और किसानों को एक मंच पर लाता है। यह पोर्टल आपको अपने गाँव या आस-पास के इलाके में रहने वाले कुशल कारीगरों और किसानों को खोजने में मदद करता है।

### 🔑 मुख्य विशेषताएँ

- **100+ कौशल** — खेती, निर्माण, मजदूरी, ड्राइविंग, तकनीक और अन्य
- **भूमिका-आधारित लॉगिन** — मजदूर, किसान और एडमिन अलग-अलग लॉगिन
- **हिंदी इंटरफ़ेस** — पूरा हिंदी में उपयोगकर्ता इंटरफ़ेस
- **डार्क मोड** — रात/दिन थीम सपोर्ट
- **28+ राज्य** — बिहार के सभी 38 जिलों सहित
- **मुफ्त** — पूरी तरह से मुफ्त, कोई शुल्क नहीं

### 🚀 कैसे शुरू करें?

```bash
# रिपॉजिटरी क्लोन करें
git clone https://github.com/your-username/gaon-rozgar.git
cd gaon-rozgar

# डिपेंडेंसी इंस्टॉल करें
bun install

# डेटाबेस सेटअप करें
bun run db:push

# डेव सर्वर शुरू करें
bun run dev
```
