# CloudWise

## 1. Project overview
**CloudWise** by Pawani Dubey, Roll No. 2500320100808, CSE-26, ABES Engineering College, Ghaziabad. Cloud Hackathon 2026 — Problem 2.

Summary: Recommends cloud service and deployment models, compares costs, and simulates 24-hour auto-scaling.

## 2. System parameters
All values live in `lib/config.js` so they can be verified or updated in one place.

| Parameter | Value |
|---|---|
| Target utilisation | 70% per instance |
| Minimum instances | 1 at every hour |
| Scale-up delay | 1 hour (new instances serve traffic from the next hour) |
| IaaS VM Small (2 vCPU, 4 GB) | ₹4/hr, 100 req/s |
| IaaS VM Medium (4 vCPU, 8 GB) | ₹8/hr, 200 req/s |
| IaaS VM Large (8 vCPU, 16 GB) | ₹16/hr, 400 req/s |
| Reserved IaaS (any size) | 40% off, billed for all 720 hours/month |
| PaaS app instance | ₹6/hr, 150 req/s (scales one instance at a time) |
| SaaS subscription | ₹150 per user/month, unlimited capacity |
| On-premise server (= VM Large) | ₹2,40,000 over 36 months (₹6,666.67/month) + ₹3,000/month upkeep, 400 req/s |
| Storage | ₹2 per GB-month |
| Data transfer out | ₹5 per GB |

Formula: `instances = max(1, ceil(rps / (capacity × 0.7)))`

Assumptions: SaaS and on-premise have no separate storage or transfer charge. Hour 0 starts fully provisioned. The elasticity chart uses the selected VM size. Break-even counts hardware as paid upfront. SaaS thresholds (500 users, 100 req/s) are custom heuristic rules documented on `/how-we-decide`.

## 3. Technical architecture
Browser (User) -> Vercel (Next.js Frontend + UI + Recharts) -> Vercel Functions (Next.js API Routes, Stateless) -> Neon / Supabase Postgres (Managed Database)

| Layer | Technology | Service Model | Why |
|---|---|---|---|
| Frontend | Next.js, Tailwind CSS, Recharts on Vercel | PaaS | Vercel builds, hosts, and serves the app over CDN |
| Backend | Next.js route handlers on Vercel Functions | PaaS (serverless) | Stateless API; Vercel manages servers and auto-scaling |
| Database | Neon or Supabase Postgres | PaaS (managed DB) | Provider manages DB infrastructure; we own schema and data |
| Source Code | GitHub (public repository) | SaaS | Version control and CI/CD integration with Vercel |

The app does not use IaaS because no OS-level control is required.

## 4. Proof of zero cost
- **Vercel Hobby (Free):** Frontend hosting and serverless API functions
- **Neon Free / Supabase Free:** Managed Postgres database
- **GitHub Free:** Public source code repository

No credit or debit card was entered, and no paid or pay-as-you-go plan was started.

## 5. Scaling to 800 users
Static pages are served from Vercel's global CDN, and API route handlers are stateless, so Vercel can spin up parallel function instances as concurrent requests rise. Cost and elasticity calculations run purely in memory and require no database access.

The likely first bottleneck is the **database**: each scenario save or fetch opens a connection, so a burst of simultaneous writes could hit connection or free-tier compute limits. In that case, users would see a "Database unavailable" message while cost estimates continue working normally. Using the provider's **pooled connection string** mitigates connection exhaustion. Further improvements would include caching saved scenarios and adding rate limiting. *(Note: This has not been load-tested at 800 concurrent users.)*

## 6. Setup and API
Run locally:
`npm install`
`cp .env.example .env.local` (add your Postgres `DATABASE_URL`)
`npm run dev`

Environment variable: `DATABASE_URL` (set in `.env.local` locally and under **Project Settings → Environment Variables** on Vercel).

| Endpoint | Purpose |
|---|---|
| `GET /health`, `GET /api/health` | Returns `roll_no`, `problem`, and deployed `commit` SHA |
| `POST /api/estimate` | Returns costs, recommendation, elasticity curve, break-even, and mixed plan |
| `GET /api/scenarios` | Lists the latest 100 saved scenarios |
| `POST /api/scenarios` | Saves a workload scenario and returns `{ id, url }` |
| `GET /api/scenarios/:id` | Fetches a single saved scenario by ID |

Sample `POST /api/estimate` request body:
`{"title":"Demo","users":800,"storageGb":100,"dataOutGb":200,"vmSize":"auto","osControl":false,"dataOnCampus":false,"shared":false,"hourlyRps":[5,3,2,2,3,8,20,45,120,260,320,300,220,240,280,250,180,120,90,110,130,90,40,15]}`

## 7. Important links
- **Live demo:** https://cloud-wise-2500320100808.vercel.app/
- **Health endpoint:** https://cloud-wise-2500320100808.vercel.app/health
- **GitHub repository:** https://github.com/Pawani-0997/CloudWise---2500320100808 (`Pawani-0997`)

## 8. Declaration
This is the individual work of Pawani Dubey (Roll No. 2500320100808), completed for Cloud Hackathon 2026. I can explain every part of the codebase.

**AI tools used:** Claude (Anthropic) was used to assist with scaffolding, code generation, and documentation formatting.
