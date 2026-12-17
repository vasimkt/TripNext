# TripNext — Unified Tourist Hub & Travel Agency Package Aggregator Portal

**TripNext** is a full-stack MERN (`MongoDB`, `Express.js`, `React.js`, `Node.js`) travel aggregator and planning portal that unifies curated tour packages from multiple travel agencies into one portal—matching travellers based on their exact situation, budget, group size, dates, weather suitability, and accessibility needs—alongside a **Gemini AI Trip Planner**, **Google Maps route & travel time integration**, **Smart Budget & Daily Expense Tracker**, **AI Destination Guides**, and **Admin Analytics Portal**.

---

## 1. Complete Folder Structure

```text
TripNext/
├── README.md
├── postman/
│   └── TripNext_API_Collection.json
├── backend/
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/
│       │   └── db.js
│       ├── models/
│       │   ├── User.js
│       │   ├── Agency.js
│       │   ├── Package.js
│       │   ├── TripPlan.js
│       │   ├── Destination.js
│       │   ├── Expense.js
│       │   ├── Category.js
│       │   └── ContactMessage.js
│       ├── middleware/
│       │   ├── authMiddleware.js
│       │   └── errorMiddleware.js
│       ├── services/
│       │   ├── geminiService.js
│       │   ├── mapsService.js
│       │   └── packageMatcherService.js
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── destinationController.js
│       │   ├── agencyController.js
│       │   ├── packageController.js
│       │   ├── tripPlanController.js
│       │   ├── expenseController.js
│       │   └── adminController.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── destinationRoutes.js
│       │   ├── agencyRoutes.js
│       │   ├── packageRoutes.js
│       │   ├── tripPlanRoutes.js
│       │   ├── expenseRoutes.js
│       │   └── adminRoutes.js
│       ├── scripts/
│       │   └── runDemoServer.js
│       ├── utils/
│       │   └── seedData.js
│       └── tests/
│           └── api.test.js
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    ├── public/
    │   └── images/
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── context/
        │   ├── AuthContext.jsx
        │   └── CompareContext.jsx
        ├── services/
        │   └── api.js
        ├── components/
        │   ├── Navbar.jsx
        │   ├── HeroSection.jsx
        │   ├── DestinationCard.jsx
        │   ├── PackageCard.jsx
        │   ├── CompareDrawer.jsx
        │   ├── PrintableItinerary.jsx
        │   ├── ScrollToTopButton.jsx
        │   └── Footer.jsx
        └── pages/
            ├── HomePage.jsx
            ├── DestinationsPage.jsx
            ├── DestinationDetailPage.jsx
            ├── PackagesHubPage.jsx
            ├── AiTripPlannerPage.jsx
            ├── BudgetPlannerPage.jsx
            ├── TravelGuidesPage.jsx
            ├── ProfilePage.jsx
            ├── AgencyDashboardPage.jsx
            ├── AdminDashboardPage.jsx
            ├── LoginPage.jsx
            ├── RegisterPage.jsx
            ├── AboutPage.jsx
            └── ContactPage.jsx
```

---

## 2. Setup Instructions in VS Code

### Prerequisites
- **Node.js** v20+ and **npm** v10+
- **MongoDB Atlas** account (or run with `npm run dev:demo` using the built-in in-memory database with auto-seeded sample data)
- Optional API keys:
  - `GEMINI_API_KEY` from Google AI Studio (`https://aistudio.google.com/apikey`)
  - `GOOGLE_MAPS_API_KEY` from Google Cloud Console (Directions & Places APIs)
  *(Note: When keys are omitted, TripNext automatically runs its built-in smart itinerary & route estimation fallback so every feature works offline/locally too.)*

### Step 1: Install Dependencies
Open two terminals in VS Code:

**Terminal 1 — Backend:**
```bash
cd backend
npm install
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm install
```

### Step 2: Configure Environment (`backend/.env`)
Copy `backend/.env.example` to `backend/.env`:
```bash
cd backend
copy .env.example .env
```
Update `MONGODB_URI` with your MongoDB Atlas connection string, and optionally fill in `GEMINI_API_KEY` and `GOOGLE_MAPS_API_KEY`.

### Step 3: Seed MongoDB Atlas (if using Atlas)
```bash
cd backend
npm run seed
```

### Step 4: Run Backend & Frontend
- **With MongoDB Atlas configured:**
  ```bash
  # Terminal 1 (Backend on http://localhost:5000)
  cd backend
  npm run dev

  # Terminal 2 (Frontend on http://localhost:5173)
  cd frontend
  npm run dev
  ```
- **Quick Zero-Config Demo Mode (no Atlas URI needed yet):**
  ```bash
  # Terminal 1 (Starts in-memory MongoDB + auto-seeds all 6 collections)
  cd backend
  npm run dev:demo

  # Terminal 2
  cd frontend
  npm run dev
  ```

---

## 3. Demo Credentials (Seeded Accounts)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Traveller** | `alex@tripnext.com` | `TripNext@123` |
| **Agency Partner** | `agency@tripnext.com` | `TripNext@123` |
| **Admin** | `admin@tripnext.com` | `TripNext@123` |

---

## 4. Testing Endpoints in Postman

1. Open **Postman** and click **Import**.
2. Select `postman/TripNext_API_Collection.json`.
3. Ensure the backend server is running at `http://localhost:5000`.
4. Run **1. Auth & User Module -> Login Traveller** (and **Login Admin**) — Postman test scripts automatically store `{{token}}` and `{{adminToken}}` into collection variables for all protected requests!
5. Test:
   - `POST /api/packages/match` — Smart Situation-Based Package Matching
   - `POST /api/packages/compare` — Side-by-Side Package Comparison
   - `POST /api/trips/generate` — Gemini AI Trip Plan + Google Maps Route Suggestions
   - `GET /api/expenses` / `POST /api/expenses` — Budget Breakdown, Over-Limit Warnings & Daily Expense Tracker
   - `GET /api/admin/analytics` — Admin Dashboard Analytics & Website Reports

### Automated Backend Test Suite
```bash
cd backend
npm test
```

---

## 5. Deploy Live on the Internet

This repository (`https://github.com/vasimkt/TripNext`) includes production configs for **Render**, **Vercel**, and **Docker / Railway**:

### Option A: Render (Unified Full-Stack Node + React — Recommended)
1. Create a free cluster on **MongoDB Atlas** and copy your connection string (`MONGODB_URI`).
2. Go to [Render Dashboard](https://dashboard.render.com/) -> **New +** -> **Blueprint**, and connect `vasimkt/TripNext`.
3. Render automatically reads `render.yaml` (`npm run build` + `npm start`), prompts you for `MONGODB_URI` (plus optional `GEMINI_API_KEY` and `GOOGLE_MAPS_API_KEY`), auto-seeds the database on first startup (`AUTO_SEED=true`), and serves both the React UI and `/api/*` endpoints from one live HTTPS URL.

### Option B: Vercel (Static React SPA + Serverless Express API)
1. Import `vasimkt/TripNext` in [Vercel](https://vercel.com/new).
2. Vercel automatically detects `vercel.json` (`frontend/dist` + `/api/[...all].js`).
3. Add environment variables in Vercel Project Settings:
   - `MONGODB_URI` (MongoDB Atlas URI)
   - `JWT_SECRET` (any long random string)
   - `AUTO_SEED=true`
   - Optional: `GEMINI_API_KEY`, `GOOGLE_MAPS_API_KEY`
4. Click **Deploy**.

### Option C: Docker / Railway / Fly.io
Build and run anywhere using the included `docker/Dockerfile`:
```bash
docker build -f docker/Dockerfile -t tripnext .
docker run -p 5000:5000 -e MONGODB_URI="your_atlas_uri" -e JWT_SECRET="your_secret" tripnext
```
