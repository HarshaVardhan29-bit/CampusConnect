# CampusConnect — Test Suite Documentation

**Project:** CampusConnect · Manav Rachna University  
**Date:** 2026  
**Stack:** Node.js 26 · React 18 · TypeScript · MongoDB / file-demo  
**Test run command:** `node tests/<suite>.mjs`

---

## Test Results Summary

| Suite | File | Type | Tests | Status |
|---|---|---|---|---|
| API & Auth | `tests/api.mjs` | Unit + Integration | 70 HTTP assertions | ✅ PASS |
| UI / DOM | `tests/ui.mjs` | Integration (jsdom) | 33 route paths, 5 roles | ✅ PASS |
| Startup / CLI | `tests/startup.mjs` | System | 2 boot cycles | ✅ PASS |
| SSR / Route Render | `tests/verify.mjs` | Unit + SSR | 29 routes, 20 role contexts | ✅ PASS |
| Geometry / 3D / CSS | `tests/geometry.mjs` | Unit | 3 viewports, 6 picks each | ✅ PASS |

**All 5 suites pass with zero failures.**

---

## Suite 1 — API & Authentication (`tests/api.mjs`)

### Type
HTTP integration tests against a real Express server with in-memory storage.

### How to run
```bash
node tests/api.mjs            # in-memory storage (fast)
node tests/api.mjs --mongo    # real MongoDB (requires mongodb-memory-server)
```

### What is tested

#### Authentication & Authorization
| Test | Expected | Result |
|---|---|---|
| Unauthenticated complaint access | 401 Unauthorized | ✅ |
| Cross-origin request (invalid origin header) | 403 Forbidden | ✅ |
| Register with admin role (blocked) | 400 Bad Request | ✅ |
| Wrong password login | 401 Unauthorized | ✅ |
| Login all 6 roles (student, faculty, staff, staff2, supervisor, admin) | 200, correct role returned | ✅ |
| Duplicate email registration | 409 Conflict | ✅ |
| Student accessing audit log | 403 Forbidden | ✅ |
| Faculty accessing user list | 403 Forbidden | ✅ |
| Admin user list (no password hashes exposed) | 200, hash fields absent | ✅ |

#### Campus Directory
| Test | Expected | Result |
|---|---|---|
| Buildings list includes Library (Block T) | name contains 'Library' | ✅ |
| Floors query for Engineering block | returns results | ✅ |
| Room search for B-308 | returns results | ✅ |

#### Complaint Lifecycle (11-step workflow)
| Step | Actor | Action | Result |
|---|---|---|---|
| 1 | Student | Create complaint with PDF evidence | 201 Created ✅ |
| 2 | Supervisor | Receives real-time Socket.IO notification | notification.ticket matches ✅ |
| 3 | Student | Download evidence | returns PDF bytes ✅ |
| 4 | Unauthorized | Evidence access | 404 ✅ |
| 5 | Student | Request escalation | status updated ✅ |
| 6 | Supervisor | Escalate | status = Escalated ✅ |
| 7 | Supervisor | Assign to staff2 | assigned ✅ |
| 8 | Staff2 | Complete (wrong revision — concurrent assign) | 409 Conflict ✅ |
| 9 | Supervisor | Reassign to staff | reassigned ✅ |
| 10 | Staff | Accept → Progress → Complete | status = Review ✅ |
| 11 | Supervisor | Return for work → Staff resubmit → Approve | status = Resolved ✅ |

#### Additional
- Concurrent assignment race condition → exactly one 200, one 409 ✅
- Admin cannot re-approve already-resolved ticket ✅
- Audit log records all admin actions ✅
- Announcement audience filtering (student sees CSE post, staff doesn't) ✅
- Notification read state (mark one / mark all) ✅
- Password reset flow (forgot → code → reset → login with new password) ✅
- Session invalidated after logout ✅

---

## Suite 2 — UI / DOM (`tests/ui.mjs`)

### Type
Full React application rendered in jsdom with a real loopback API server. Tests user flows via DOM events — no browser required.

### How to run
```bash
node tests/ui.mjs
```

### Routes tested

| Route | Selector waited for | Result |
|---|---|---|
| `/` | `.premLanding` | ✅ |
| `/overview` | `h1` | ✅ |
| `/student/dashboard` | `.ticket` | ✅ |
| `/student/my-complaints` | `.sheet .ticket` | ✅ |
| `/student/profile` | `input[name=name]` | ✅ |
| `/notifications` | `.inbox` | ✅ |
| `/announcements` | `.post` | ✅ |
| `/directory/faculty` | `.post` | ✅ |
| `/explore-campus` | `.plan` | ✅ |
| `/navigation/directory` | `.campus` | ✅ |
| `/navigation/live` | `.campus` | ✅ |
| `/navigation/prototype` | `.campus` | ✅ |
| `/campus/digital-twin` | `.warning` (WebGL not in jsdom) | ✅ |

### User flow tests

| Flow | Steps | Result |
|---|---|---|
| Campus search — room lookup | Type 'B-308' in search, match appears | ✅ |
| Campus search — faculty lookup | Type 'Bhalla', place=T link appears | ✅ |
| Student complaint — full cycle | Raise → submit → track → escalate → staff accepts → progress → resolve | ✅ |
| Supervisor review | Assign → staff accepts → progress → submit for review → approve | ✅ |
| Faculty complaint | Same lifecycle as student | ✅ |
| Announcement | Faculty publishes → student sees it | ✅ |
| Notifications | Mark all as read → 0 unread | ✅ |
| Route guard | Unauthenticated access to `/admin/accounts` → redirect to `/login` | ✅ |
| Logout | Session cleared, subsequent `/auth/me` returns 401 | ✅ |

### Roles tested across 33 route paths
student · faculty · staff · supervisor · admin

---

## Suite 3 — Startup / CLI (`tests/startup.mjs`)

### Type
System test — spawns the actual Node.js server process and communicates with it over HTTP.

### How to run
```bash
node tests/startup.mjs
```

### What is tested

| Test | Description | Result |
|---|---|---|
| Cold boot | Server starts, prints address, responds to login | ✅ |
| Password shown once | Demo password printed only on first boot | ✅ |
| Hot restart with existing data | Second boot reuses data file, same password works | ✅ |
| Password not stored in plaintext | Demo JSON file does not contain the raw password | ✅ |
| Cleanup | Temp data files removed after test | ✅ |

---

## Suite 4 — SSR Route Rendering (`tests/verify.mjs`)

### Type
Server-side rendering verification. Bundles the React app with esbuild and renders every registered route to HTML string using `renderToPipeableStream`.

### How to run
```bash
node tests/verify.mjs
```

### What is tested

#### Campus / Indoor module
| Test | Result |
|---|---|
| 44 rooms across all buildings | ✅ |
| 796 route planning trials (all origin/dest/accessibility combos) | ✅ |
| Accessible routes never use stairs | ✅ |
| Same start/dest → route length = 1 | ✅ |
| Complaint history, assignment, resolution per role | ✅ |
| Notification links match ticket IDs | ✅ |

#### Route rendering (29 routes)
| Test | Result |
|---|---|
| All 29 registered routes render HTML > 120 chars | ✅ |
| Wildcard `*` renders "Page not found" | ✅ |
| Alias routes render identical HTML (`/maintenance/dashboard` = `/maintenance/staff`) | ✅ |
| Directory query `/navigation/directory?q=B-204` returns B-204 | ✅ |
| No-match query returns "No matches" | ✅ |
| Lift route includes "Take the lift" | ✅ |

#### Role context (20 contexts)
- student, faculty, staff, supervisor across 5 shared routes each
- Faculty profile updates propagate to directory view
- Faculty consultation hours can be hidden with privacy flag
- Ticket workflow rendered correctly per role (accept, resolve, supervisor approve)
- Notification targets link to correct ticket IDs

---

## Suite 5 — Geometry / 3D Scene / CSS (`tests/geometry.mjs`)

### Type
Headless 3D scene tests with WebGL stub renderer. CSS responsive breakpoint verification against the production build.

### How to run
```bash
node tests/geometry.mjs
```

### CSS Breakpoint Tests (3 viewports)

| Viewport | Selector | Property | Expected | Result |
|---|---|---|---|---|
| 390px | `.campus .split` | `grid-template-columns` | `minmax(0,1fr)` (single col) | ✅ |
| 768px | `.campus .split` | `grid-template-columns` | `minmax(0,1fr)` (single col) | ✅ |
| 1440px | `.campus .split` | `grid-template-columns` | `minmax(0,1fr) minmax(298px,33%)` | ✅ |
| All | `.mt-16` | `margin-top` | `4rem` | ✅ |
| All | `.h-16` | `height` | `4rem` | ✅ |

### 3D Scene Tests (per viewport)

| Test | 390px | 768px | 1440px |
|---|---|---|---|
| All 6 campus buildings in camera frustum | ✅ | ✅ | ✅ |
| Ray-pick each building by screen coords | ✅ | ✅ | ✅ |
| Floor marker height correct per building | ✅ | ✅ | ✅ |
| Orbit drag moves camera | ✅ | ✅ | ✅ |
| Reset returns to exact initial position | ✅ | ✅ | ✅ |
| Zoom reduces camera distance | ✅ | ✅ | ✅ |
| Focus shortens camera distance further | ✅ | ✅ | ✅ |
| Overhead view: camera.y >> camera.z | ✅ | ✅ | ✅ |

### Simulator
| Test | Result |
|---|---|
| Position advances on each tick | ✅ |
| Stops at destination index | ✅ |
| Interval cleaned up on unsubscribe | ✅ |

---

## Bugs Found and Fixed

| Bug | Test that caught it | Fix |
|---|---|---|
| `geometry.mjs` read first CSS file alphabetically (`Workspace-*.css`) instead of main bundle — `.campus .split` rule not found | `geometry.mjs` assertion at line 58 | Changed to merge all CSS files by sorting by size and concatenating all `.css` chunks |
| `ui.mjs` looked for `div.feature` on landing page — no longer exists after premium landing redesign | `ui.mjs` route map | Updated selector to `.premLanding` which is the root class of the new landing component |

---

## How to Run All Tests

```bash
# Run all suites in sequence
node tests/api.mjs
node tests/startup.mjs
node tests/verify.mjs
node tests/geometry.mjs
node tests/ui.mjs
```

Each suite exits with code 0 on success, non-zero on failure. All currently exit 0.

### Note on `tests/portal.mjs` (Playwright / Selenium)
This suite requires Microsoft Edge or Chromium installed and runs full browser automation including:
- Real login flow through the browser
- 3D WebGL canvas render verification with pixel readback
- Campus map interactions
- Full complaint lifecycle through the browser UI
- Responsive layout at 390 / 768 / 1440 px

Run with:
```bash
node tests/portal.mjs
```
Requires `playwright-core` and an installed browser channel (defaults to `msedge`). Set `BROWSER_CHANNEL=chromium` to use Chromium instead.

---

## Test Architecture

```
tests/
├── api.mjs        Unit + integration — Express server, real HTTP, in-memory DB
├── startup.mjs    System — spawns child process, real file I/O
├── verify.mjs     Unit — esbuild bundle, React SSR, route/data assertions
├── geometry.mjs   Unit — headless WebGL stub, CSS PostCSS parser
├── ui.mjs         Integration — jsdom, real API server, DOM event simulation
├── portal.mjs     E2E / Selenium — Playwright, real browser, pixel verification
├── flows.js       Browser-side test harness (loaded by portal.mjs iframes)
└── runner.html    Manual browser test runner (open in browser)
```

---

*Generated automatically — CampusConnect test run, all suites green.*
