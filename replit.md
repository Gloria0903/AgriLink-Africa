# AgriLink Africa

## Overview

A full-stack agriculture platform that helps small-scale African farmers improve productivity and sell produce directly to buyers. Solves market access, crop disease detection, and weather info challenges.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + Tailwind CSS (shadcn/ui, framer-motion, recharts)
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Authentication**: JWT (jsonwebtoken + bcryptjs)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts/
├── agrilink/           # React + Vite frontend (served at /)
└── api-server/         # Express API server (served at /api)
lib/
├── api-spec/           # OpenAPI spec + Orval codegen config
├── api-client-react/   # Generated React Query hooks
├── api-zod/            # Generated Zod schemas from OpenAPI
└── db/                 # Drizzle ORM schema + DB connection
```

## Database Schema

- `users` — farmers and buyers, with role enum
- `farmer_profiles` — farm name, location, crops grown
- `produce_listings` — marketplace listings
- `farm_records` — expenses, harvest yield, notes

## API Routes

- `POST /api/auth/register` — register farmer or buyer
- `POST /api/auth/login` — login, returns JWT
- `GET /api/auth/me` — get current user
- `GET/PUT /api/farmers/profile` — farmer profile CRUD
- `GET/POST /api/produce` — marketplace listings
- `GET/PUT/DELETE /api/produce/:id` — single listing
- `GET /api/produce/my` — farmer's own listings
- `POST /api/disease/detect` — AI crop disease detection
- `GET /api/weather?location=` — weather + forecast
- `GET/POST /api/farm-records` — farm record management
- `DELETE /api/farm-records/:id` — delete record

## Features

1. **Auth** — JWT-based, farmer/buyer roles, register/login
2. **Farmer Dashboard** — stats, quick actions, recent listings
3. **Farm Profile** — location, farm size, crops grown
4. **Produce Marketplace** — browse, search, filter produce
5. **AI Disease Detection** — upload image, get diagnosis + treatment
6. **Weather** — current conditions + 5-day forecast + farming advice
7. **Farm Records** — track expenses, harvest yield, notes

## Demo Accounts (password: password)

- `farmer.demo@agrilink.africa` — Amara Diallo (Farmer, Kano Nigeria)
- `grace.wanjiku@agrilink.africa` — Grace Wanjiku (Farmer, Nakuru Kenya)
- `emeka.okafor@agrilink.africa` — Emeka Okafor (Farmer, Enugu Nigeria)
- `buyer.demo@agrilink.africa` — Kofi Mensah (Buyer)
