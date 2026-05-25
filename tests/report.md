# Q4 Test Report — Retirement Notes App
**Date:** 2026-05-23  
**Suite run:** `npm test` (Jest 29, --forceExit)  
**Environment:** Node 24 / jsdom (components), Node (API)

---

## Summary

| Suite | Tests | Passed | Failed | Todo |
|-------|-------|--------|--------|------|
| API unit (`tests/unit/api.test.js`) | 12 | **12** | 0 | 0 |
| Component unit (`tests/unit/components.test.jsx`) | 6 | **6** | 0 | 0 |
| Integration (`tests/integration/api.integration.test.js`) | 4 | 0 | 0 | **4** |
| **TOTAL** | **22** | **18** | **0** | **4** |

**Result: ✅ PASS** — 18/18 active tests passing, 0 failures.

---

## API Unit Tests — `tests/unit/api.test.js`

| # | Test | Status | Time |
|---|------|--------|------|
| 1 | GET /api/health → 200 + `{ status: "ok", count }` | ✅ PASS | 67 ms |
| 2 | GET /api/topics → 200 + non-empty sorted string array | ✅ PASS | 9 ms |
| 3 | GET /api/notes → 200 + notes array with correct shape | ✅ PASS | 9 ms |
| 4 | GET /api/notes?topic= → exact topic filter | ✅ PASS | 32 ms |
| 5 | GET /api/notes?search=roth → case-insensitive search | ✅ PASS | 13 ms |
| 6 | GET /api/notes/1 → 200 + note with id 1 | ✅ PASS | 11 ms |
| 7 | GET /api/notes/99999 → 404 | ✅ PASS | 10 ms |
| 8 | POST /api/notes (valid) → 201 + auto-id | ✅ PASS | 25 ms |
| 9 | POST /api/notes (missing title) → 400 | ✅ PASS | 7 ms |
| 10 | PUT /api/notes/2 → 200 + updated fields | ✅ PASS | 6 ms |
| 11 | PUT /api/notes/99999 → 404 | ✅ PASS | 7 ms |
| 12 | DELETE /api/notes/:id → 200 + subsequent GET 404 | ✅ PASS | 17 ms |

---

## Component Unit Tests — `tests/unit/components.test.jsx`

| # | Test | Status | Time |
|---|------|--------|------|
| 1 | NoteCard renders title and topic | ✅ PASS | 93 ms |
| 2 | TopicGroup renders heading and all notes in group | ✅ PASS | 54 ms |
| 3 | NotesList renders notes grouped by topic | ✅ PASS | 34 ms |
| 4 | App shows loading state before fetch resolves | ✅ PASS | 12 ms |
| 5 | App shows notes grouped by topic after fetch resolves | ✅ PASS | 116 ms |
| 6 | App shows error message when fetch fails | ✅ PASS | 30 ms |

---

## Integration Tests — `tests/integration/api.integration.test.js`

Marked as `test.todo()` — scaffolded for future implementation once E2E tooling (Playwright/Cypress) is configured.

| # | Scenario | Status |
|---|----------|--------|
| 1 | Full create → read → update → delete CRUD cycle | 📋 TODO |
| 2 | Frontend loads and displays notes grouped by topic | 📋 TODO |
| 3 | Topic filter in UI shows only matching notes | 📋 TODO |
| 4 | Search bar narrows results in real time | 📋 TODO |

---

## Runtime Verification

| Check | Result |
|-------|--------|
| API health `GET http://localhost:3001/api/health` | ✅ `{"status":"ok","count":28}` |
| Frontend served `GET http://localhost:3000` | ✅ HTML + React app delivered |
| Notes data seeded (28 notes, 13 topics) | ✅ Confirmed |
| Expense Ratio topic notes included | ✅ 6 notes (ids 23–28) |

---

## Issues Encountered & Resolved

| Issue | Fix |
|-------|-----|
| `setupFilesAfterFramework` typo in package.json jest config | Corrected to `setupFilesAfterEnv` |
| `TextEncoder is not defined` in supertest under jsdom | Added `@jest-environment node` docblock to api.test.js |
| `getByText` ambiguity — topic appears in both heading and NoteCard badge | Switched to `getByRole('heading', { name })` |
| QA background agent denied Write permissions | Test files written directly by lead agent |
