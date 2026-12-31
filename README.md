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
