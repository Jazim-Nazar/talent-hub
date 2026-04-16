# Campus Talent Platform

## Overview

A full-stack campus talent platform connecting university students with companies for real-world project collaborations, with admin oversight.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui
- **Routing**: Wouter (frontend), Express (backend)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Features

- **Student registration** with skills and equipment tracking
- **Company project posting** with skill requirements
- **Admin dashboard** with platform stats, student/company assignment management
- **Student dashboard** to view active tasks, submit work, and sign IPR agreements
- **Company dashboard** to manage projects and review student submissions
- **Project workflow tracking** with statuses (open → in_progress → completed)
- **IPR agreement system** per project with digital signing

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Database Schema

Tables:
- `students` — registered students with skills and equipment
- `companies` — registered companies
- `projects` — company project postings with required skills and status
- `assignments` — student-to-project assignments with roles and status
- `submissions` — work submitted by students for their assignments
- `ipr_agreements` — IPR agreements per student per project with signing status

## API Spec

Located at `lib/api-spec/openapi.yaml`. Endpoints include:
- CRUD for students, companies, projects
- Assignment management (admin assigns students to projects)
- Submission tracking (students submit work, admins/companies review)
- IPR agreement creation and signing
- Dashboard summary endpoints for admin, student, and company views

## Roles / Access Patterns

- **Landing page (`/`)**: Role selector — navigate to Admin, Student (by ID), or Company (by ID) views
- **Admin (`/admin`)**: Full platform management — students, companies, projects, assignments
- **Student (`/student/:id`)**: Personal dashboard — tasks, submissions, IPR agreements
- **Company (`/company/:id`)**: Own projects, active students, pending submissions review
- **Public (`/projects`)**: Browse open projects

## Important Notes

- `lib/api-zod/src/index.ts` must only export from `./generated/api` (not `./generated/types` which causes duplicate export errors)
- After modifying `lib/api-spec/openapi.yaml`, run codegen and then re-fix `lib/api-zod/src/index.ts` if needed
