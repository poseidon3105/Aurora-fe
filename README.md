# Aurora Frontend v2 (ProjectFlow Core)

Modern, feature-driven React frontend for the Aurora Checklist & Task Management System.

## Architecture

- `src/app/`: Application root, Providers (Query, Router, Theme), Store & Router
- `src/features/`: Domain-driven feature modules (auth, dashboards, projects, checklists, tasks, comments, attachments, tags, notifications, user-roles, users, activity-log)
- `src/lib/`: Axios instance with auto-refresh JWT interceptors, env config, queryClient, utils
- `src/shared/`: Reusable UI kit, common components (TopNavbar, Sidebar, ScreenSwitcher), custom hooks, layouts, model & type definitions
- `src/styles/`: Global Tailwind CSS tokens
- `projectflow/`: Original UI/UX prototype reference

## Quick Start

```bash
npm install
npm run dev
```
