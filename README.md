# TalentGrid — Modern Careers Portal & Applicant Tracking System (ATS)

A full-stack recruitment portal and HR Applicant Tracking System built with **Next.js (App Router)**, **TypeScript**, **Prisma ORM**, and **PostgreSQL**.

## Key Features

### Public Careers Portal (`/` & `/apply`)
- **Multi-Step Application Form:** 4-step guided flow with per-step schema validation using React Hook Form + Zod.
- **AI Resume Auto-Fill Simulation:** One-click profile parsing demo with loading states and toast notifications.
- **Live Hiring Pipeline Tracker:** Post-submission confirmation screen with unique application ID (`TG-2026-XXXXXX`) and stage tracker.
- **Custom Skeleton Loaders & Dark/Light Mode:** Responsive UI built with Tailwind CSS and Lucide icons.

### HR Admin Dashboard (`/admin` & `/login`)
- **Secure Authentication:** Password hashing with `bcryptjs`, signed JWT sessions via `jose`, stored in `HttpOnly` cookies, and protected by Next.js middleware (`proxy.ts`).
- **Real-Time Pipeline Management:** Update candidate stages (`RECEIVED` → `SCREENING` → `INTERVIEW` → `OFFER` → `REJECTED`) with optimistic UI updates persisted to PostgreSQL.
- **Search, Filter & Candidate Modal:** Instant search by name, skill, role, or ID; status filter tabs; and a full candidate detail modal with external links.

## Tech Stack

- **Framework:** Next.js (App Router), React, TypeScript
- **Styling & UX:** Tailwind CSS, shadcn/ui, Lucide Icons, Sonner (Toasts)
- **Forms & Validation:** React Hook Form, Zod (shared client & server schemas)
- **Database & ORM:** PostgreSQL (Neon), Prisma ORM
- **Auth & Security:** `bcryptjs`, `jose` (JWT), `HttpOnly` Cookies, Route Protection

## Local Setup

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/YOUR_USERNAME/talentgrid.git](https://github.com/YOUR_USERNAME/talentgrid.git)
   cd talentgrid
