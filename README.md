# Project Management SaaS

A workspace for organizing an organization’s people and coordinating project work. Members can manage teams and projects, plan sprints, track tasks, discuss task details, and upload task attachments. Organization owners can initiate subscription payments through the connected backend payment gateway.

## What the app supports

- Register and sign in through the backend API.
- Create and select an organization, then manage its members and teams.
- Create and manage projects, assign a team, and view project details.
- Create, edit, and manage sprints within a project.
- Create and update tasks, assign members, change task status and priority, and delete tasks.
- View task comments and add, edit, or delete comments.
- Upload a file attachment to a task.
- Initiate a payment for the selected organization, redirect to the payment URL returned by the backend, and view payment history and payment details.

The frontend uses the backend as its source of truth. It does not create mock projects, sprints, tasks, comments, or payment results. Payment success and failure callbacks are verified by the backend payment integration.

## Tech stack

- Next.js App Router and TypeScript
- Tailwind CSS and Base UI / shadcn-style components
- TanStack Query for API data fetching, caching, and mutations
- TanStack Form and Zod for form handling and validation
- `ofetch` API client with credential and access-token support
- Sonner notifications and Lucide icons

## Requirements

- Bun `1.4.4` (the repository’s package manager)
- A running backend API compatible with this frontend

## Getting started

Install dependencies:

```bash
bun install
```

Set the backend API base URL in `.env.local`. It must include the API version prefix because the frontend appends endpoint paths such as `/auth/login` and `/project/...`:

```env
NEXT_PUBLIC_BACKEND_BASE_URL=http://localhost:5000/api/v1
```

Replace the example host or port with the address where your backend is running. Start the backend first, then start the frontend:

```bash
bun dev
```

Open [http://localhost:3000](http://localhost:3000).

Create an account or sign in with an account provided by the backend. Choose an organization from **Organizations** before opening organization-specific pages. Only the organization owner can initiate its payment; the backend enforces this permission as well.

## Useful commands

```bash
bun dev                 # Start the local development server
bun run lint            # Run Biome checks
bunx tsc --noEmit       # Run TypeScript checks
bun run build           # Create a production build
bun run start           # Serve the production build
```

## Application routes

- `/` — public product landing page
- `/login` and `/register` — authentication
- `/dashboard` — workspace overview
- `/dashboard/organizations` — organization selection and management
- `/dashboard/members` — selected organization members
- `/dashboard/teams` — selected organization teams
- `/dashboard/projects` — selected organization projects
- `/dashboard/projects/[projectId]` — project details and sprint/task sections
- `/dashboard/projects/[projectId]/sprints/[sprintId]` — sprint details
- `/dashboard/projects/[projectId]/tasks/[taskId]` — task details, comments, and file upload
- `/dashboard/payments` — payment initiation and payment history
- `/dashboard/payments/[paymentId]` — payment details

## Project structure

```text
src/
  api/          Backend API functions and response types
  app/          Next.js routes and layouts
  components/   Reusable forms, dialogs, and UI components
  hooks/        TanStack Query hooks and cache behavior
  lib/          API client and shared utilities
  providers/    Application-level providers
  validation/   Zod schemas
```

## Payments

Payment initiation sends the selected organization ID to the backend. The frontend redirects to the `paymentUrl` returned by that endpoint; it does not collect or store card details or gateway credentials. The backend’s configured gateway callbacks perform success or failure verification. The payment history endpoint currently returns completed payments for organizations owned by the signed-in user.

## Limitations

- Task attachments support upload only; the backend does not currently expose attachment list, edit, or delete endpoints.
- Payment success and failure handling is owned by the backend callback flow; the frontend does not simulate payment outcomes.
- There is no automated test runner configured in this repository.
