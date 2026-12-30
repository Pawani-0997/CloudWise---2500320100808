# CloudWise

## 1. Project overview
**CloudWise** by Pawani Dubey, Roll No. 2503201000808, CSE-26, ABES Engineering College, Ghaziabad. Cloud Hackathon 2026, Problem 2.

Summary: Recommends cloud service and deployment models, and compares costs from workload inputs.

## 2. System parameters
All values live in `lib/config.js`.

| Parameter | Value |
|---|---|
| Target utilisation | 70% per instance |
| Minimum instances | 1 at every hour |
| Scale-up delay | 1 hour |
| VM Small (2 vCPU, 4 GB) | ₹4/hr, 100 req/s |
| VM Medium (4 vCPU, 8 GB) | ₹8/hr, 200 req/s |
| VM Large (8 vCPU, 16 GB) | ₹16/hr, 400 req/s |
| Reserved IaaS | 40% off, billed 720 hours |
| PaaS instance | ₹6/hr, 150 req/s, one at a time |
| SaaS | ₹150 per user per month, unlimited |
| On-premise (VM Large) | ₹2,40,000 over 36 months (₹6,666.67) + ₹3,000/month, 400 req/s |
| Storage | ₹2 per GB-month |
| Data out | ₹5 per GB |

`instances = max(1, ceil(rps / (capacity × 0.7)))`

Assumptions: SaaS and on-premise have no separate storage or transfer charge. Hour 0 starts fully provisioned. The elasticity chart uses the selected VM size. Break-even counts hardware as paid upfront. SaaS thresholds (500 users, 100 req/s) are our own.

## 3. Technical architecture
```
Browser ──> Vercel (Next.js pages + API routes) ──> Postgres (Neon or Supabase)
```
| Layer | Technology | Model | Why |
|---|---|---|---|
| Frontend | Next.js, Tailwind, Recharts on Vercel | PaaS | Vercel builds and serves our code |
| Backend | Next.js route handlers on Vercel Functions | PaaS (serverless) | We deploy code, Vercel manages servers and scaling |
| Database | Neon or Supabase Postgres | PaaS (managed database) | Provider runs the database, we own schema and data |

GitHub, used to host the code, is SaaS. The app does not use IaaS because no OS control is needed.

## 4. Proof of zero cost
- Vercel Hobby (free): hosting and functions
- Neon Free or Supabase Free: Postgres
- GitHub Free: source code

No card was entered and no paid plan was started.

## 5. Scaling to 800 users
Static pages come from Vercel's CDN, and functions are stateless, so Vercel can run more of them as requests rise. Calculations are small and need no database.

The likely first failure is the database: each save or read opens a connection, so a burst can reach connection or free-tier compute limits. Users would see a "Database unavailable" message while estimates keep working. Use the provider's **pooled** connection string. Next steps would be caching saved scenarios and rate limiting. This has not been load-tested.

## 6. Setup and API
```bash
npm install
cp .env.example .env.local   # set DATABASE_URL
npm run dev
```
Environment variable: `DATABASE_URL`. On Vercel, add it under Project Settings > Environment Variables.

| Endpoint | Purpose |
|---|---|
| `GET /health`, `GET /api/health` | Roll number, problem, commit |
| `POST /api/estimate` | Workload to costs, recommendation, elasticity, break-even, mixed plan |
| `GET /api/scenarios` | List the latest 100 saved scenarios |
| `POST /api/scenarios` | Save a workload, returns `{id, url}` |
| `GET /api/scenarios/:id` | One saved scenario |

Request body:
```json
{"title":"Demo","users":800,"storageGb":100,"dataOutGb":200,"vmSize":"auto","osControl":false,"dataOnCampus":false,"shared":false,"hourlyRps":[5,3,2,2,3,8,20,45,120,260,320,300,220,240,280,250,180,120,90,110,130,90,40,15]}
```

## 7. Important links
- Live demo: _add link_
- Health: _add link_/health
- GitHub repository: _add link_ (handle: Pawani-0997)
- Demo video: _add link_

## 8. Declaration
This is the individual work of Pawani Dubey. AI tools, Antigravity and Claude (Anthropic), were used to assist with scaffolding and code generation.
