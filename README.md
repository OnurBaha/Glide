# Glide v2.0 — Enterprise Project Management System

Full-stack project management platform built with **.NET 10 Clean Architecture (CQRS + MediatR + FluentValidation + EF Core PostgreSQL + JWT Auth)** and **React 19 + Redux Toolkit + Tailwind CSS v4**.

## Architecture

- **`backend/Core`**: Generic `EfRepositoryBase<TEntity, TId, TContext>`, `HashingHelper` (HMACSHA512), `JwtHelper`, `AuthorizationBehavior`, `RequestValidationBehavior`, `BaseBusinessRules`, `ExceptionMiddleware`.
- **`backend/Domain`**: 17 domain entities (`Workspace`, `User`, `Project`, `ProjectMember`, `Cycle`, `Module`, `WorkItem`, `Comment`, `Attachment`, `Doc`, `CustomerRequest`, `Activity`, `AutomationRule`, `AiInteraction`, `SavedReport`, `WorkspaceSetting`, `WorkspaceMember`) + 7 enums.
- **`backend/Application`**: MediatR CQRS commands/queries, FluentValidation validators, business rules, DTO mappers, server-side AI proxy.
- **`backend/Persistance`**: `GlideDbContext`, Fluent API `EntityConfigurations` for all 17 tables, EF Core PostgreSQL migrations, concrete repositories, and `GlideDbSeeder`.
- **`backend/WebAPI`**: Thin MediatR controllers inheriting `BaseController`, JWT Bearer authentication, Swagger UI, CORS, automatic migration + seeding on startup.
- **`frontend`**: React 19, Redux Toolkit slices, React Router v7, RBAC route guards, Tailwind CSS v4, dark/light theme.

## Quick Start (Single Command)

1. Copy `backend/WebAPI/appsettings.Example.json` to `backend/WebAPI/appsettings.Development.json` (git-ignored).
2. Ensure Docker Desktop is running — `start-glide.ps1` automatically launches PostgreSQL 16 on port `5433` (`docker compose up -d`).
3. From the repository root, run:
   ```powershell
   .\start-glide.ps1
   ```
   Or from `frontend/`:
   ```powershell
   npm run dev:full
   ```

- **Frontend:** `http://localhost:5173`
- **Backend API & Swagger:** `http://localhost:5205/swagger`

## Seeded Demo Accounts (Password: `password123`)

- **Admin:** `admin@marmara.tech.hub`
- **Project Manager:** `pm@marmara.tech.hub`
- **Member:** `member@marmara.tech.hub`
- **Guest:** `guest@marmara.tech.hub`
