<div align="center">

# Glide — Enterprise Project Management & Autonomous AI Workspace

**A full-stack Agile project management platform engineered with .NET 10 Clean Architecture, CQRS/MediatR, PostgreSQL 16, React 19, and an Autonomous AI Project Manager Agent.**

[![CI](https://github.com/OnurBaha/project-management-system-continue/actions/workflows/ci.yml/badge.svg)](https://github.com/OnurBaha/project-management-system-continue/actions/workflows/ci.yml)
[![.NET 10](https://img.shields.io/badge/.NET-10.0-512BD4?style=flat-square&logo=dotnet&logoColor=white)](https://dotnet.microsoft.com/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![PostgreSQL 16](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-State-764ABC?style=flat-square&logo=redux&logoColor=white)](https://redux-toolkit.js.org/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)](https://www.docker.com/)

<br />

<img src="docs/screenshots/dashboard-dark.png" alt="Glide Executive Dashboard (Dark Mode)" width="100%" />

</div>

---

## Overview

**Glide** is an end-to-end project management workspace inspired by the calm, high-density ergonomics of **Linear**, **Plane**, and **Notion**. Built from the ground up with strict separation of concerns on the backend and a flat, breathable interface on the frontend, it unifies sprint planning, Kanban execution, technical documentation, workflow automation, and an **Autonomous AI PM Agent** backed by PostgreSQL.

### Core Capabilities

- **Executive Workspace & Live Analytics** — Real-time KPI strip, project health matrix with CSV export, sprint completion tracking, team workload distribution, and live activity stream.
- **Drag-and-Drop Kanban & High-Density Issue Table** — Smooth status transitions persisted directly to PostgreSQL, multi-criteria filtering, bulk status/delete actions, and full inline editing.
- **Sprint Cycles & Module Roadmaps** — Full-width sprint switcher, target story points, sprint lifecycle controls (Start / Complete), backlog grooming, and burndown visualization.
- **Autonomous AI Project Manager Agent** — Reads live team roster and open-task workloads to scaffold entire projects (modules + sprints + tasks), distribute tasks fairly across team members, rebalance overloaded assignees, and author Markdown PRDs directly into PostgreSQL via a secure server-side proxy.
- **Notion-Style Knowledge Base** — Two-pane Markdown wiki with project filtering, full-text search, inline code/checklist rendering, and persistent editing.
- **Workflow Automation Engine & Live Simulator** — Rule builder (`Trigger → Condition → Action`) with step-by-step console diagnostics and one-click PDF status report generation.
- **Global `Ctrl+K` Command Palette & Dual Theme** — Keyboard-first navigation across pages, projects, and work items in both Crisp Light and Obsidian Dark themes.
- **Role-Based Access Control (RBAC)** — Granular permissions across `Admin`, `Project Manager`, `Member`, and `Guest` roles enforced on both the API pipeline and React route guards.

---

## Product Tour

### Executive Dashboard — Light & Dark Modes
A flat, zero-clutter workspace with hairline dividers, live team workload bars, sprint progress, and clickable KPI filters.

| Light Mode | Dark Mode |
| :---: | :---: |
| <img src="docs/screenshots/dashboard-light.png" alt="Dashboard Light Mode" width="100%" /> | <img src="docs/screenshots/dashboard-dark.png" alt="Dashboard Dark Mode" width="100%" /> |

---

### Work Items — Kanban Board & List View
Full HTML5 drag-and-drop across customizable workflow states, priority indicators, inline search/filter bar, and instant switch to a dense table view.

<img src="docs/screenshots/kanban-board.png" alt="Kanban Board" width="100%" />

---

### Sprint Cycles & Backlog Planning
Full-width sprint workspace featuring horizontal sprint switching, real-time completion metrics, story point targets, Kanban board, Sprint Backlog, and Burndown chart.

<img src="docs/screenshots/sprint-cycles.png" alt="Sprint Cycles" width="100%" />

---

### Autonomous AI Project Manager Agent
Powered by a server-side OpenRouter proxy with a zero-cost free model fallback chain. Supports both **Preview & Confirm** and **Autonomous Auto-Execute** modes with workload-aware team task distribution.

<img src="docs/screenshots/ai-agent.png" alt="Autonomous AI PM Agent" width="100%" />

**Supported Real Database Actions:**
| Action Type | What the Agent Executes in PostgreSQL |
| :--- | :--- |
| `CREATE_PROJECT_PLAN` | Creates a new project, assigns active team members, creates modules & sprint cycles, and distributes generated tasks evenly across the team based on role & live workload. |
| `CREATE_TASKS` | Batch-creates work items under a target project (linked to its active sprint) and assigns each task to the least-loaded team member. |
| `REASSIGN_TASKS` | Analyzes current team overload and reassigns open/overdue work items to available members. |
| `CREATE_DOC` | Authors structured technical specifications or PRDs in Markdown directly into the Knowledge Base. |

---

### Notion-Style Knowledge Base & Automation Simulator

| Knowledge Base (Markdown Wiki) | Automation Rules Engine & Simulator |
| :---: | :---: |
| <img src="docs/screenshots/docs-wiki.png" alt="Knowledge Base Docs" width="100%" /> | <img src="docs/screenshots/automations.png" alt="Automations Engine and Simulator" width="100%" /> |

---

### Global Command Palette (`Ctrl+K`)
Jump instantly to any page, project, or work item from anywhere in the workspace.

<img src="docs/screenshots/command-palette.png" alt="Ctrl+K Command Palette" width="100%" />

---

## System Architecture

Glide follows **Clean Architecture** and **CQRS** principles on the backend with strict dependency inversion and cross-cutting pipeline behaviors:

```mermaid
flowchart LR
    subgraph Frontend ["Frontend (React 19 + Vite)"]
        UI["Flat Workspace UI\n(Tailwind CSS v4)"]
        Redux["Redux Toolkit Store\n(Async Thunks + Selectors)"]
        AgentUI["AI Agent Orchestrator\n(Preview & Autonomous Modes)"]
    end

    subgraph API ["WebAPI (.NET 10)"]
        Controllers["Thin MediatR Controllers\n(JWT Bearer + RBAC)"]
        Middleware["Global Exception Middleware"]
    end

    subgraph App ["Application Layer (CQRS)"]
        Pipeline["MediatR Pipeline\n(Validation + Authorization)"]
        Handlers["Command & Query Handlers\n+ Business Rules"]
        AiProxy["Server-Side AI Proxy\n(OpenRouter Free Fallback)"]
    end

    subgraph Data ["Persistence & Infrastructure"]
        EF["EF Core 10 + Fluent API\n(17 Entity Configs + Soft Delete)"]
        PG[("PostgreSQL 16\n(Docker)")]
        OR(("OpenRouter API\n(Free Tier)"))
    end

    UI --> Redux
    AgentUI --> Redux
    Redux -->|REST + Bearer JWT| Controllers
    Controllers --> Middleware
    Middleware --> Pipeline
    Pipeline --> Handlers
    Handlers --> EF
    Handlers --> AiProxy
    EF --> PG
    AiProxy -->|HTTPS| OR
```

### Solution Structure

```text
├── backend/
│   ├── Core/                  # Generic EfRepositoryBase, HMACSHA512 HashingHelper, JWT Helper,
│   │                          # MediatR Validation & Authorization Behaviors, Global ExceptionMiddleware
│   ├── Domain/                # 17 domain entities, 7 domain enums, rich domain constructors
│   ├── Application/           # CQRS Commands & Queries, FluentValidation validators, Business Rules,
│   │                          # DTO mappers, server-side AI chat proxy
│   ├── Persistance/           # GlideDbContext, 17 Fluent API EntityConfigurations, Npgsql migrations,
│   │                          # concrete repositories, automatic database seeder
│   └── WebAPI/                # Thin MediatR controllers, JWT auth config, Swagger/OpenAPI, CORS
├── frontend/
│   └── src/
│       ├── components/        # Modular UI components (layout, dashboard, workitems, cycles, docs, ai, automations)
│       ├── pages/             # 17 lazy-loaded views (Dashboard, Kanban, Cycles, Modules, Docs, AI Agent, etc.)
│       ├── store/             # Redux Toolkit slices & memoized selectors
│       ├── services/          # Authenticated Fetch wrapper & AI service bridge
│       ├── hooks/             # Reusable filter, modal, theme, and simulator hooks
│       └── routes/            # React Router v7 with RBAC RoleRoute guards
├── docs/screenshots/          # High-resolution in-app visual assets
├── docker-compose.yml         # Dedicated PostgreSQL 16 container configuration
└── start-glide.ps1            # Single-command local full-stack launcher
```

---

## Domain Model & API Surface

### Relational Schema (17 PostgreSQL Tables)
All entities inherit from `Entity<Guid>` with audit timestamps (`CreatedDate`, `UpdatedDate`, `DeletedDate`) and global EF Core soft-delete query filters, backed by `Restrict` / `SetNull` foreign-key safety:

`Workspaces` · `WorkspaceMembers` · `WorkspaceSettings` · `Users` · `Projects` · `ProjectMembers` · `Cycles` · `Modules` · `WorkItems` · `Comments` · `Attachments` · `Docs` · `CustomerRequests` · `Activities` · `AutomationRules` · `AiInteractions` · `SavedReports`

### REST API Modules
| Controller Group | Base Route | Responsibilities |
| :--- | :--- | :--- |
| **Authentication** | `/api/auth` | JWT token issuance, HMACSHA512 credential verification, registration, current profile |
| **Projects** | `/api/projects` | Full project CRUD, member assignment/removal, health & progress aggregation |
| **Work Items** | `/api/workitems` | Task CRUD, drag-and-drop status updates, bulk status/delete operations, persistent comments |
| **Planning** | `/api/cycles`, `/api/modules` | Sprint lifecycle management (start/complete), story point targets, module roadmaps |
| **Collaboration** | `/api/docs`, `/api/requests`, `/api/activities` | Markdown wiki CRUD, customer intake triage & task conversion, live audit stream |
| **Workspace & AI** | `/api/ai`, `/api/automations`, `/api/reports`, `/api/settings` | Server-side AI proxy & interaction log, automation rules, saved reports, DB health checks |

---

## Security & Engineering Practices

- **Password Security:** Salted **HMACSHA512** hashing via `HashingHelper` — no plaintext credentials stored or compared.
- **Stateless Auth & RBAC:** Signed **JWT Bearer** tokens with role claims enforced via MediatR `AuthorizationBehavior` and frontend `RoleRoute` guards.
- **Secret Isolation:** Local database credentials, JWT signing keys, and AI API keys live exclusively in git-ignored `appsettings.Development.json` (never bundled in frontend JS or committed to Git).
- **Zero-Cost AI Proxy:** All LLM calls are proxied server-side through `/api/ai/chat` with strict free-tier model routing (`openrouter/free` with automatic `:free` fallbacks).
- **Validation Pipeline:** Every write command passes through `FluentValidation` via MediatR `RequestValidationBehavior` before hitting business logic.

---

## Local Development Setup

### Prerequisites
- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [Node.js 20+](https://nodejs.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (for PostgreSQL 16)

### Configuration

1. **Clone the repository:**
   ```bash
   git clone https://github.com/OnurBaha/project-management-system-continue.git
   cd project-management-system-continue
   ```

2. **Create your local backend configuration (git-ignored):**
   ```bash
   cp backend/WebAPI/appsettings.Example.json backend/WebAPI/appsettings.Development.json
   ```
   Update `ConnectionStrings:DefaultConnection`, `TokenOptions:SecurityKey`, and optionally `AiOptions:ApiKey` (for the OpenRouter AI Agent) in `backend/WebAPI/appsettings.Development.json`.

3. **Install frontend dependencies:**
   ```bash
   cd frontend && npm install && cd ..
   ```

### Running the Application

Start Docker Desktop, then launch PostgreSQL, the .NET 10 API, and the Vite frontend together with a single command:

```powershell
.\start-glide.ps1
```

Or run services individually:

```bash
# 1. Start PostgreSQL 16 container
docker compose up -d

# 2. Start .NET 10 WebAPI (auto-applies EF Core migrations on startup)
dotnet run --project backend/WebAPI/WebAPI.csproj

# 3. Start React 19 Frontend
cd frontend && npm run dev
```

- **Frontend Workspace:** `http://localhost:5173`
- **Backend API & Swagger UI:** `http://localhost:5205/swagger`

---

## Author

**Onur Baha Koç** — Full-Stack Software Developer (.NET & React)

[![GitHub](https://img.shields.io/badge/GitHub-OnurBaha-181717?style=flat-square&logo=github)](https://github.com/OnurBaha)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Onur_Baha_Koç-0A66C2?style=flat-square&logo=linkedin)](https://www.linkedin.com/in/onurbahakoc)
