# Build Summary — Retirement Notes App
**Built:** 2026-05-23  
**Team:** 4-agent team (BA, Backend Dev, Frontend Dev, QA) + Lead orchestration

---

## What Was Built

A full-stack retirement education notes app where users can browse 28 domain-accurate notes across 13 retirement topics, grouped by topic and searchable client-side.

### Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite 5 (port 3000) |
| Backend | Node.js 24 + Express 4 (port 3001) |
| Data | In-memory store seeded from JSON (28 notes) |
| Tests | Jest 29 + Supertest + React Testing Library |
| Dev runner | `concurrently` (runs both servers with one command) |

---

## File Structure

```
Notes_app/
├── src/
│   ├── api/
│   │   ├── server.js           Express app + CORS + mount point
│   │   ├── routes/notes.js     All 7 REST endpoints
│   │   └── data/notes.json     28 seed notes across 13 topics
│   ├── components/
│   │   ├── App.jsx             Fetch + loading/error states + search bar
│   │   ├── NotesList.jsx       Groups notes by topic alphabetically
│   │   ├── TopicGroup.jsx      Renders one topic section with heading
│   │   └── NoteCard.jsx        Individual note with badge, tags, date
│   └── main.jsx                React 18 createRoot entry point
├── tests/
│   ├── unit/
│   │   ├── api.test.js         12 API endpoint tests (Supertest)
│   │   └── components.test.jsx 6 component tests (RTL)
│   ├── integration/
│   │   └── api.integration.test.js  4 E2E todos (Playwright-ready scaffold)
│   ├── __mocks__/styleMock.js  CSS import stub for Jest
│   └── report.md               Q4 test results
├── docs/
│   └── agent-teams-reference.md
├── documentation/
│   └── build-summary.md        ← this file
├── package.json                Single manifest for all deps + jest config
├── vite.config.js              Port 3000, /api proxy to :3001
├── babel.config.json           JSX + ESM→CJS transform for Jest
└── index.html                  Vite HTML entry
```

---

## API Endpoints

| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/health` | Server status + note count |
| GET | `/api/topics` | Sorted list of all unique topics |
| GET | `/api/notes` | All notes; `?topic=` and `?search=` filters |
| GET | `/api/notes/:id` | Single note by id |
| POST | `/api/notes` | Create note (topic, title, content required) |
| PUT | `/api/notes/:id` | Merge-patch update |
| DELETE | `/api/notes/:id` | Delete and return note |

---

## Retirement Topics Covered (13 total)

| Topic | Notes |
|-------|-------|
| 401(k) | Contribution limits, employer match, SECURE 2.0 super catch-up |
| 403(b) | Plan basics, 15-year service catch-up |
| Traditional IRA | Contribution and deductibility rules |
| Roth IRA | Income limits + tax-free growth, 5-year rule |
| SEP IRA | Self-employed high contribution limits |
| SIMPLE IRA | Small business rules |
| Pension | Defined benefit vs. defined contribution |
| Social Security | FRA + claiming strategy, COLA + max benefit |
| Medicare | Parts A & B, Parts C & D |
| RMD | Starting age + calculation, penalties + Roth exemption |
| Target-Date Funds | Glide path mechanics, to vs. through strategies |
| Catch-Up Contributions | 2024 limits across all accounts, maximization strategy |
| **Expense Ratios** | Gross vs. net, management fee + 12b-1, load funds, no-load + TER, fee waivers, compounding drag |

> Expense Ratios topic added mid-build per user request — BA researched all 6 notes and the data was passed through the full pipeline.

---

## Key Decisions

**In-memory data store:** No database was added to keep the setup zero-dependency beyond npm. The store resets on server restart, which is fine for a notes/reference app at this stage. Adding a SQLite or Postgres layer is a straightforward next step.

**CommonJS for the API:** The backend uses `require()`/`module.exports` so that Supertest can import `app` directly without ESM interop complexity in Jest. Vite handles ESM on the frontend side.

**Single `package.json`:** Both frontend and backend deps live in one manifest. Scripts (`dev`, `api`, `client`, `test`) are clean and composable.

**Inline styles:** All React components use inline style objects — no CSS files, no external UI libraries. This keeps the repo dependency-light and makes the components self-contained for testing.

**`@jest-environment node` docblock on api.test.js:** The global Jest environment is `jsdom` (needed for React component tests). The API test file opts out per-file to avoid `TextEncoder`/`TextDecoder` polyfill conflicts introduced by supertest's transitive deps.

**Named exports for components:** `NoteCard`, `TopicGroup`, and `NotesList` use named exports; `App` uses a default export. This matches how React Testing Library dynamic imports work cleanest in test files.

---

## How to Run

### Start both servers (recommended)
```bash
npm install        # first time only
npm run dev        # starts API on :3001 + Vite on :3000
```
Open **http://localhost:3000**

### Start servers individually
```bash
npm run api        # Express API only  →  http://localhost:3001
npm run client     # Vite frontend     →  http://localhost:3000
```

### Run tests
```bash
npm test                    # full suite
npm run test:unit           # unit tests only
npm run test:integration    # integration placeholders
```

---

## Agent Team Coordination Log

| Agent | Role | Output |
|-------|------|--------|
| **BA** (Round 1) | Retirement domain research | 22 notes across 12 topics |
| **BA-expense** (Round 2) | Expense ratio deep-dive (added mid-build per user request) | 6 notes, topic "Expense Ratios" |
| **BackendDev** | REST API + package.json + seed data | 6 files: server.js, routes, notes.json, package.json, babel.config.json, styleMock.js |
| **QA** (background) | Unit test scaffolding | Denied Write access — lead wrote tests directly |
| **FrontendDev** | React components + Vite config | 7 files: index.html, vite.config.js, main.jsx, App.jsx, NotesList.jsx, TopicGroup.jsx, NoteCard.jsx |
| **Lead** | Coordination, fixes, test runs, deliverables | Fixed Jest config key (`setupFilesAfterEnv`), `@jest-environment node`, `getByRole` query fixes |
