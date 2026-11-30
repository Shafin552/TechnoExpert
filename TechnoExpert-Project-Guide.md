# TechnoExpert — Complete Project Guide

> A self-contained reference so you can find, read, and edit any part of the project without AI assistance.

---

## 1. Project Architecture (Big Picture)

```
TechnoExpert/
├── src/                  ← FRONTEND (React + Vite)
│   ├── main.jsx          ← ALL frontend logic (single file, ~540 lines)
│   ├── style.css         ← Base/global CSS
│   ├── extra.css         ← Component-level CSS (admin, forms, overlays)
│   └── premium.css       ← Visual/animation CSS (effects, marquees, layouts)
│
├── api/                  ← BACKEND (NestJS + Oracle)
│   ├── src/
│   │   ├── routes.ts     ← ALL API endpoints (single file, ~900 lines)
│   │   ├── main.ts       ← Server startup (CORS, rate-limit, helmet)
│   │   ├── oracle.ts     ← Database connection pool helper
│   │   ├── module.ts     ← NestJS module wiring
│   │   ├── mailer.ts     ← Email sending (SMTP)
│   │   └── errors.ts     ← Global error handler/filter
│   ├── .env              ← All secrets and config (DO NOT COMMIT)
│   └── scripts/
│       └── create-admin.mjs  ← CLI script to create admin users
│
├── database/
│   ├── schema.sql        ← Full Oracle DB schema (run once)
│   ├── seed.sql          ← Sample/starter data
│   └── migrations/       ← Incremental schema changes
│       ├── 002_service_detail_content.sql
│       ├── 003_product_detail_content.sql
│       └── 004_industry_logos_rows.sql
│
├── uploads/              ← Uploaded images (created automatically)
├── dist/                 ← Built frontend (auto-generated, don't edit)
├── index.html            ← Single HTML shell (rarely edited)
├── vite.config.js        ← Vite build config
└── package.json          ← Root scripts
```

**How the three layers talk:**
- Browser loads `dist/index.html` → runs `src/main.jsx` (compiled to JS)
- `main.jsx` calls the API at `http://localhost:4000/api/v1/...`
- API reads/writes Oracle DB, serves data as JSON
- Uploaded images are saved to `uploads/` and served at `/api/v1/media/:id`

---

## 2. How to Start the Project

| What | Command | Where to run |
|------|---------|-------------|
| Start frontend (dev) | `npm run dev` | `TechnoExpert/` |
| Start API (dev, auto-reload) | `npm run api:dev` | `TechnoExpert/` |
| Start both together | `npm run dev:full` | `TechnoExpert/` |
| Build frontend for production | `npm run build` | `TechnoExpert/` |
| Build API for production | `npm --prefix api run build` | `TechnoExpert/` |
| Run built API | `npm --prefix api run start` | `TechnoExpert/` |

> [!IMPORTANT]
> After editing **any** `.jsx` or `.css` file, run `npm run build` before testing in a production environment. In dev mode (`npm run dev`), changes are reflected automatically.

**URLs when running locally:**
- Frontend: `http://localhost:5173`
- API: `http://localhost:4000/api/v1`
- API docs (Swagger): `http://localhost:4000/api/docs`
- Admin panel: `http://localhost:5173/admin`

---

## 3. Environment Variables (`api/.env`)

This file controls everything the API needs. **Never share this file.**

```
PORT=4000                          ← API port
WEB_ORIGIN=http://localhost:5173   ← Frontend URL (CORS whitelist)
PUBLIC_API_URL=http://localhost:4000/api/v1  ← URL the frontend uses

MEDIA_ROOT=../uploads              ← Where uploaded images are saved
                                     (relative to api/ folder)
                                     → resolves to TechnoExpert/uploads/

ORACLE_USER=TECHNOEXPERT           ← Oracle DB username
ORACLE_PASSWORD=...                ← Oracle DB password
ORACLE_CONNECT_STRING=localhost:1521/FREEPDB1  ← DB connection

JWT_SECRET=...                     ← Session token signing key
ADMIN_EMAIL=...                    ← Default admin email
ADMIN_PASSWORD=...                 ← Default admin password

SMTP_HOST=                         ← Email server (leave blank = email disabled)
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=
MAIL_FROM=
NOTIFICATION_EMAIL=
```

> [!CAUTION]
> If you change `MEDIA_ROOT`, uploaded images will appear broken because the path changes. Leave it as `../uploads`.

---

## 4. The Database (`database/schema.sql`)

All tables are prefixed with `TE_`. Here is what each table stores:

### Content Tables
| Table | What it holds | Admin section |
|-------|--------------|---------------|
| `TE_SERVICES` | Service listings | Services |
| `TE_SERVICE_CATEGORIES` | Service category tags | Service Categories |
| `TE_SERVICE_CAPABILITIES` | Bullet points inside a service detail | Service Capabilities |
| `TE_SERVICE_PACKAGES` | Pricing packages for a service | Service Packages |
| `TE_SERVICE_STATS` | Numbers/stats on service page | Service Stats |
| `TE_SERVICE_PARTNERS` | Partner logos on service page | Service Partners |
| `TE_PRODUCTS` | Product listings | Products |
| `TE_PRODUCT_CATEGORIES` | Product category tags | Product Categories |
| `TE_PRODUCT_MODULES` | Sections inside a product detail page | Product Modules |
| `TE_PRODUCT_PACKAGES` | Pricing packages for a product | Product Packages |
| `TE_PRODUCT_STATS` | Numbers/stats on product page | Product Stats |
| `TE_PRODUCT_PARTNERS` | Partner logos on product page | Product Partners |
| `TE_PRODUCT_USERS` | "Used by" logos on product page | Product Users |
| `TE_RESOURCES` | Blog/resource articles | Resources |
| `TE_RESOURCE_CATEGORIES` | Resource category tags | Resource Categories |
| `TE_INDUSTRIES` | Industry logos (marquee rows) | Industries |
| `TE_PROJECTS` | Portfolio/case study items | Projects |
| `TE_FEEDBACK` | Testimonials/reviews | Feedback |
| `TE_TEAM` | Team member profiles | Team |
| `TE_JOBS` | Job listings | Jobs |
| `TE_FAQS` | FAQ entries | FAQs |

### Site Structure Tables
| Table | What it holds | Admin section |
|-------|--------------|---------------|
| `TE_ABOUT_CONTENT` | About page text sections | About Content |
| `TE_JOURNEY_MILESTONES` | Timeline on About page | Journey |
| `TE_HOME_SECTIONS` | Homepage section config | Home Sections |
| `TE_SITE_SETTINGS` | Global site settings | Settings |
| `TE_NAVIGATION_ITEMS` | Nav menu links | Navigation |
| `TE_FOOTER_SECTIONS` | Footer column groups | Footer |
| `TE_FOOTER_ITEMS` | Footer links inside columns | Footer Items |
| `TE_SEO_METADATA` | SEO titles/descriptions per page | SEO |

### System Tables
| Table | What it holds |
|-------|--------------|
| `TE_ADMIN_USERS` | Admin login accounts |
| `TE_ROLES` | Role definitions (admin, content_editor) |
| `TE_PERMISSIONS` | Permission keys |
| `TE_USER_ROLES` | Which user has which role |
| `TE_ROLE_PERMISSIONS` | Which role has which permissions |
| `TE_MEDIA` | Records of uploaded files |
| `TE_INQUIRIES` | Contact form submissions |
| `TE_JOB_APPLICATIONS` | Career form submissions |
| `TE_AUDIT_LOGS` | Record of admin actions |

### Key Columns That Appear Everywhere
- **`status`** — `'draft'` = hidden from public, `'published'` = visible, `'archived'` = hidden
- **`sort_order`** — lower number = appears first
- **`deleted_at`** — if set, the record is soft-deleted (hidden everywhere)
- **`slug`** — the URL-safe version of the title, e.g. `my-product-name`

### `TE_ABOUT_CONTENT` — Recognised Keys
Only two keys are wired up in the frontend:
| `content_key` | Controls |
|---|---|
| `who_we_are` | "Who We Are" section heading and paragraph |
| `founder` | Founder portrait, heading, and message |

### `TE_INDUSTRIES` — Special Columns
| Column | Purpose |
|--------|---------|
| `logo_url` | URL/path of the industry logo image |
| `display_row` | Which marquee row (1, 2, 3, or 4). Row 2 moves right-to-left; others move left-to-right |

---

## 5. The API (`api/src/routes.ts`)

This is a single large file. Here is how it is structured:

### Top of file — `entities` object (lines ~13–55)
```ts
const entities = {
  products: { table: 'TE_PRODUCTS', fields: ['title','slug',...] },
  services: { table: 'TE_SERVICES', fields: [...] },
  ...
}
```
**This is the most important thing to understand.** Every content type listed here gets automatic CRUD endpoints. The `fields` array controls which columns are readable and writable through the API. If a column is not in `fields`, the API ignores it.

**To add a new column to an existing content type:**
1. Add the column to Oracle (via SQL or migration)
2. Add the column name to the `fields` array in `entities`
3. Run `npm --prefix api run build`

### Auth System (lines ~60–100)
- `POST /api/v1/auth/login` — takes `{email, password}`, sets a cookie `te_admin`
- `GET /api/v1/auth/me` — checks if logged in
- `POST /api/v1/auth/logout` — clears cookie
- Protected by `AdminGuard` — checks JWT cookie + CSRF token on mutations

### Public Endpoints (no login required)
All start with `/api/v1/public/`:
```
GET /public/services          → list all published services
GET /public/products          → list all published products
GET /public/resources         → list all published resources
GET /public/industries        → list all published industries
GET /public/team              → list all team members
GET /public/jobs              → list all open jobs
GET /public/faqs              → list all FAQs
GET /public/projects          → list all projects
GET /public/feedback          → list all testimonials
GET /public/about             → about content (founder, who_we_are)
GET /public/journey           → timeline milestones
GET /public/home              → homepage section config
GET /public/navigation        → nav menu items
GET /public/footer            → footer sections and links
GET /public/settings          → public site settings
GET /public/seo/defaults      → default SEO data
GET /public/seo/:type/:id     → SEO for a specific record
GET /public/products/:slug/modules    → product detail sections
GET /public/products/:slug/packages   → product pricing
GET /public/products/:slug/stats      → product stats
GET /public/products/:slug/partners   → product partners
GET /public/products/:slug/users      → product user logos
GET /public/products/:slug/feedback   → product testimonials
GET /public/services/:slug/capabilities → service feature bullets
GET /public/services/:slug/packages   → service pricing
GET /public/services/:slug/stats      → service stats
GET /public/services/:slug/partners   → service partners
GET /public/services/:slug/feedback   → service testimonials
```

### Admin Endpoints (login required)
All start with `/api/v1/admin/`:
```
GET    /admin/:entity           → list records
POST   /admin/:entity           → create new record
PATCH  /admin/:entity/:id       → update record
DELETE /admin/:entity/:id       → soft-delete record

POST   /admin/media/upload      → upload an image file
GET    /admin/users             → list admin users
POST   /admin/users             → create admin user
PATCH  /admin/users/:id         → update admin user
GET    /admin/inquiries         → contact form submissions
GET    /admin/applications      → job applications
GET    /admin/audit             → audit log
```

### Image Upload Flow
1. Admin uploads file in a form → `POST /admin/media/upload`
2. File saved to `TechnoExpert/uploads/<uuid>.<ext>`
3. Record inserted into `TE_MEDIA`
4. Response includes `{ url: '/api/v1/media/<uuid>' }`
5. That URL is stored in the content record (e.g. `hero_image_url`)
6. Frontend loads image from `http://localhost:4000/api/v1/media/<uuid>`

> [!WARNING]
> Never use Oracle reserved words as bind variable names. Avoid: `:size`, `:key`, `:url`, `:id`, `:private`, `:alt`, `:mime`. Use descriptive names like `:fileSize`, `:storageKey`.

---

## 6. The Frontend (`src/main.jsx`)

This is a single large file (~540 lines). Every page, every component, every admin screen lives here. Here is the map:

### React Components (top of file, lines 1–237)
| Component | Purpose |
|-----------|---------|
| `ScrollProgress` | Thin progress bar at top of page |
| `PointerMotion` | Custom cursor with trail |
| `SiteHeader` | Navigation bar (React, always mounted) |
| `SiteFooter` | Footer (React, always mounted) |
| `ReactWebsite` | Root wrapper that holds header + footer |
| `CmsEditorDialog` | The admin popup form for editing any record |

### Global State Variables (line ~233)
```js
let apiReady = false       // true once API data has loaded
let siteNav = []           // navigation items from API
let siteFooter = []        // footer items from API
let siteSettings = {}      // site settings from API
let siteAbout = []         // about content records
let siteJourney = []       // journey milestone records
let siteSeo = null         // default SEO data
```

### Page Render Functions (lines 241–264)
Each function builds the HTML for one page and calls `shell()` to inject it:

| Function | URL it renders |
|----------|---------------|
| `home()` | `/` |
| `about()` | `/about` |
| `services()` | `/services` |
| `serviceDetail(item)` | `/services/:slug` |
| `products()` | `/products` |
| `productDetail(item)` | `/products/:slug` |
| `resources()` | `/resources` |
| `resource(item)` | `/resources/:slug` |
| `careers()` | `/careers` |
| `jobDetail(job)` | `/careers/:slug` |
| `contact()` | `/contact` |
| `notFound()` | any unknown URL |

### Helper HTML Functions (lines 245–251)
| Function | Returns |
|----------|---------|
| `hero(kicker, title, desc, cta, href)` | Hero banner HTML |
| `sectionIntro(kicker, title, desc)` | Section heading block |
| `reveal(items, klass, kind)` | A grid of cards with reveal animation |
| `cta()` | The closing "Let's talk" section |
| `visual()` | The floating orb graphic in the hero |
| `renderIndustries()` | The 4-row marquee of industry logos |

### Admin Panel (lines 269–300)
`adminPanel()` builds the entire CMS interface. It reads from the `configs` object (line 279) which defines:
- What entities appear in the sidebar
- What fields each entity's form has
- What labels each field shows

**To add a new field to an admin form:**
1. Add the field name to the entity's `fields` array in `api/src/routes.ts`
2. Add the field to `configs.<entityName>` array inside `adminPanel()` in `main.jsx`
3. Add a human label to `cmsLabels` object (line 279)
4. If it is an image field, add its name to the `cmsImages` Set

### `cmsImages` Set (search for `cmsImages` in main.jsx)
This Set contains field names that should render as image upload controls instead of text inputs:
```js
const cmsImages = new Set([
  'hero_image_url', 'photo_url', 'logo_url',
  'image_url', 'og_image_url'
]);
```
Add a field name here to make it show an image upload button in admin forms.

### After-API Functions (lines 492–501)
These run after the API data loads to patch the static HTML with real data:

| Function | What it does |
|----------|-------------|
| `renderRoute()` | Decides which page function to call based on URL |
| `applyAbout()` | Patches the `/about` page with DB content |
| `applyHomepageConfig()` | Patches the homepage hero with DB settings |
| `applyHomeRecords()` | Injects dynamic content into homepage sections |
| `applySeo()` | Sets `<title>` and meta tags |
| `hydrateDetail()` | Loads all sub-data for service/product detail pages |
| `hydrateProductDirectory()` | Loads product category filters |
| `hydrateFromApi()` | Master loader — calls all of the above |

> [!IMPORTANT]
> After any dynamic HTML is injected, you must call `observeReveal()` and `setupPremium()` or sections will stay invisible (`opacity: 0`). This is already done in `hydrateDetail()`.

---

## 7. The CSS Files

### `src/style.css` — Base Styles
- CSS variables (colours, fonts) at the top in `:root {}`
- Global resets, typography, spacing
- Core page structures: `.nav`, `.hero`, `.section`, `.footer`
- Specific page elements: `.founder-body`, `.portrait-placeholder`, `.timeline`, etc.
- **Edit here for:** changing colours, fonts, base layout, any structural element

### `src/extra.css` — Component Styles
- Admin/CMS panel styles: `.cms-panel`, `.cms-form`, `.cms-table`
- Image upload controls: `.cms-image-field`, `.cms-image-preview`
- Overlay and modal: `.cms-overlay`, `.cms-dialog`
- Login page: `.login-wrap`
- Founder portrait: `.founder-portrait`
- **Edit here for:** admin UI appearance, form styling, overlays

### `src/premium.css` — Visual Effects
- Animated gradient backgrounds and glows
- `.reveal` scroll-fade-in animation
- Curved/bending text effect (`.hero-copy h1`)
- Industry marquee rows: `.industry-cloud`, `.industry-row`, `.industry-logo-item`
- Product detail page layout: `.product-detail-art`, `.product-content-card`
- **Edit here for:** animations, effects, product/service page visual layouts

### CSS Variables (in `style.css` `:root{}`)
```css
--ink:    #101c32   /* main text colour */
--muted:  #64748b   /* secondary text */
--blue:   #377dff   /* primary brand blue */
--blue2:  #1456d9   /* darker blue */
--line:   #dce7f5   /* border colour */
--pale:   #f2f7ff   /* light background */
--mono:   'your monospace font'
--display:'your display font'
```

---

## 8. Where to Look for Specific Changes

### "I want to change the text in the hero banner on a page"
→ Find the page's render function in `main.jsx` (e.g. `function home()`, `function about()`)
→ Edit the `hero('KICKER', 'Title text', 'Description')` call

### "I want to change a colour sitewide"
→ `src/style.css`, top of file, `:root {}` block — change the CSS variable

### "I want to add a new field to a content type (e.g. add a phone number to Team)"
1. Run `ALTER TABLE TE_TEAM ADD (phone VARCHAR2(50));` in Oracle
2. Add `'phone'` to `team.fields` array in `api/src/routes.ts`
3. Add `'phone'` to the team config array in `adminPanel()` in `main.jsx`
4. Add `phone: 'Phone number'` to `cmsLabels` in `main.jsx`
5. Run `npm run build` and `npm --prefix api run build`

### "I want to add a new page"
1. Add a new function `function myPage() { shell(`...html...`) }` in `main.jsx`
2. In `renderRoute()`, add a case: `if (path === '/mypage') return myPage();`
3. Add a nav link in `adminPanel()` → Navigation Items section

### "I want to change how the product detail page looks"
→ Edit `function productDetail(item)` in `main.jsx` for structure/content
→ Edit `src/premium.css` for visual styling (search `.product-detail`)

### "I want to change the industry marquee speed or direction"
→ `src/premium.css` — search for `.industry-row`
→ `animation-duration` controls speed; `reverse` on animation controls direction
→ `src/main.jsx` — `renderIndustries()` builds the rows (Row 2 gets `.rtl` class)

### "I want to add a new About page section driven by a new content key"
1. Add a record to `TE_ABOUT_CONTENT` with your new `content_key`
2. In `applyAbout()` in `main.jsx`, add:
   ```js
   const mySection = siteAbout.find(x => x.content_key === 'my_key');
   if (mySection) { /* find DOM element and patch it */ }
   ```
3. Make sure the matching DOM element exists in the `about()` function's HTML

### "I want to change what shows in the admin sidebar"
→ `adminPanel()` function in `main.jsx` — the `configs` object
→ Add or remove entity names from the sidebar list

### "I want to change how images are stored or served"
→ `api/.env` → `MEDIA_ROOT` path
→ `api/src/routes.ts` → the `media/upload` POST handler

---

## 9. Build & Deploy Workflow

**Every time you edit any source file:**
```powershell
# Frontend changes (src/*.jsx, src/*.css):
cd C:\Users\USER\Desktop\TechnoExpert
npm run build

# API changes (api/src/*.ts):
npm --prefix api run build

# Then restart the API:
npm --prefix api run start
```

**Check the build succeeded:** Exit code must be `0`. If there are errors, they print to the terminal.

**Production deployment checklist:**
1. Update `api/.env` with production URLs, DB credentials, strong JWT secret
2. `npm run build` → copy `dist/` to your web server
3. `npm --prefix api run build` → run `npm --prefix api run start` on the server
4. Set `WEB_ORIGIN` to your real domain

---

## 10. Admin Panel Quick Reference

**URL:** `/admin` (login with the email/password in `api/.env`)

| Sidebar Section | What you edit |
|----------------|--------------|
| Services | Main service cards |
| Service Categories | Tags for grouping services |
| Service Capabilities | Bullet features on a service detail page |
| Service Packages | Pricing tiers on a service detail page |
| Service Stats | Numbers/metrics on a service detail page |
| Service Partners | Partner logos on a service detail page |
| Products | Main product cards |
| Product Categories | Tags for grouping products |
| Product Modules | Content sections on a product detail page |
| Product Packages | Pricing tiers on a product detail page |
| Product Stats | Numbers/metrics on a product detail page |
| Product Partners | Partner logos on a product detail page |
| Product Users | "Used by" logos on a product detail page |
| Resources | Blog articles |
| Industries | Logo + row assignment for the marquee |
| Team | Team member profiles |
| Jobs | Job listings |
| FAQs | FAQ entries |
| Projects | Portfolio items |
| Feedback | Testimonials |
| About Content | `who_we_are` and `founder` sections |
| Journey | Timeline milestones on About page |
| Home Sections | Homepage section configuration |
| Navigation | Nav menu links |
| Footer / Footer Items | Footer columns and links |
| Settings | Global site settings |
| SEO | Per-page SEO titles/descriptions |
| Admin Users | Manage admin accounts |

---

## 11. Common Mistakes to Avoid

> [!CAUTION]
> **Never use these as Oracle bind variable names:** `:size`, `:key`, `:url`, `:id`, `:private`, `:alt`, `:mime`, `:type`. They are Oracle reserved words and will cause a silent `ORA-01745` crash. Use `:fileSize`, `:storageKey`, etc.

> [!WARNING]
> **Never edit files in `dist/`** — they are auto-generated and overwritten every build.

> [!WARNING]
> **After injecting dynamic HTML**, always call `observeReveal()` and `setupPremium()` or sections will stay invisible due to the `opacity: 0` reveal animation not triggering.

> [!NOTE]
> **PowerShell does not support `&&`** for chaining commands. Use `;` or `if ($LASTEXITCODE -eq 0) { ... }` instead.

> [!NOTE]
> **Slug matching is URL-decoded.** The function `decodeSlug()` in `main.jsx` handles URL-encoded characters in slugs (e.g. spaces encoded as `%20`).
