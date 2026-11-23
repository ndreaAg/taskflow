# TaskFlow

A full-stack task board: a **Spring Boot 3 REST API** (Java 21) and a **React 18 + TypeScript** frontend.
Create tasks, move them between columns (drag and drop or keyboard), filter, search and track progress.

![CI](https://github.com/ndreaAg/taskflow/actions/workflows/ci.yml/badge.svg)
![Java](https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.3-6DB33F?logo=springboot&logoColor=white)
![React](https://img.shields.io/badge/React-18-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-blue)

![TaskFlow board](docs/screenshot-light.png)

## Features

- Kanban board with three columns: **To do**, **In progress**, **Done**
- Create, edit and delete tasks with priority and due date; overdue tasks are highlighted
- Move tasks with drag and drop, or with a select menu (works with keyboard and screen readers)
- Search by title (debounced) and filter by priority
- Progress bar with live statistics
- Optimistic updates: cards move instantly and roll back if the API fails
- Validation on both sides (Zod in the browser, Bean Validation in the API) with the same rules
- Light and dark mode, responsive layout

## Architecture

```
React (Vite)  ──/api──►  Spring Boot API  ──JPA──►  H2 (dev) / PostgreSQL (Docker)
TanStack Query           Controller → Service → Repository
react-hook-form + Zod    DTOs · Problem Details errors · OpenAPI docs
```

**Backend** (`backend/`)
- Layered design: `TaskController` (HTTP) → `TaskService` (business rules, transactions) → `TaskRepository` (Spring Data JPA)
- Java `record` DTOs, so the JPA entity is never exposed to clients
- Dynamic filters with JPA `Specification`s, plus pagination and sorting
- Consistent errors with RFC 9457 **Problem Details** (`404`, `400` with field errors, `409` on concurrent edits)
- Optimistic locking with `@Version`
- OpenAPI / Swagger UI, health check with Actuator
- Profiles: `dev` (in-memory H2 + demo data) and `prod` (PostgreSQL, settings from environment variables)

**Frontend** (`frontend/`)
- React 18 + TypeScript (strict mode)
- Server state with **TanStack Query**: caching, cache invalidation, request cancellation and optimistic updates
- Custom hooks: `useTasks`, `useChangeStatus`, `useDebounce`
- Forms with **react-hook-form + Zod**, showing both client and server validation errors
- Performance: `React.memo` cards, `useCallback` handlers, `useMemo` grouping
- Accessible: native `<dialog>`, labels, `aria-*` attributes, visible focus

## Getting started

### Option 1: Docker (everything in one command)

```bash
docker compose up --build
```

Open http://localhost:3000. This starts PostgreSQL, the API and the frontend served by Nginx.

### Option 2: Run locally

Requirements: Java 21, Maven 3.9+, Node 22+.

```bash
# Terminal 1 – API on http://localhost:8080 (H2 database with demo data)
cd backend
mvn spring-boot:run

# Terminal 2 – frontend on http://localhost:5173
cd frontend
npm install
npm run dev
```

- API docs: http://localhost:8080/swagger-ui.html
- H2 console: http://localhost:8080/h2-console (JDBC URL `jdbc:h2:mem:taskflow`, user `sa`)

## API

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/tasks?status=&priority=&search=&page=&size=&sort=` | List tasks with filters and pagination |
| `GET` | `/api/tasks/{id}` | Get one task |
| `GET` | `/api/tasks/stats` | Count tasks by status |
| `POST` | `/api/tasks` | Create a task (`201` + `Location` header) |
| `PUT` | `/api/tasks/{id}` | Update a task |
| `PATCH` | `/api/tasks/{id}/status` | Move a task to another column |
| `DELETE` | `/api/tasks/{id}` | Delete a task (`204`) |

Example error (`400`):

```json
{
  "title": "Validation failed",
  "status": 400,
  "detail": "Some fields are invalid",
  "errors": { "title": "Title is required" }
}
```

## Tests

```bash
cd backend && mvn verify      # JUnit 5 + Mockito unit tests, MockMvc integration tests
cd frontend && npm test       # Vitest + React Testing Library
```

GitHub Actions runs the backend build, frontend lint, tests and build on every push and pull request.

## Roadmap

- [ ] Authentication with Spring Security + JWT (tasks per user)
- [ ] Database migrations with Flyway
- [ ] End-to-end tests with Playwright
- [ ] Deploy (API on Render/Railway, frontend on Vercel)

## Author

**Andrea Aguirre** · [GitHub](https://github.com/ndreaAg)

## License

[MIT](LICENSE)
