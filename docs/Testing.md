# Verification · 24 December 2026

## Executed checks

| Check | Result and scope |
| --- | --- |
| TypeScript and production build | Passed. Vite built the client and the reference assets. The lazy Three.js controls chunk is 512.53 kB before compression, above the 500 kB warning threshold |
| Demo CLI | Passed two starts on a temporary local port. A generated credential still worked after restart. The saved JSON did not contain that password |
| REST and Socket.IO | Passed 70 HTTP helper assertions plus direct static asset, cross-origin and concurrent assignment checks. The suite used in-memory storage with Mongoose validation and a real loopback socket |
| React DOM integration | Passed 33 distinct application paths across five roles against a temporary persistent data file. Covered campus and sample room search, WebGL fallback, escalation, staff acceptance and progress, supervisor review, student resolution, notices, read state and sign-out |
| Original frontend | Passed 29 registered routes and the wildcard, 20 role contexts, legacy booking and complaint checks and 796 simulated indoor routing combinations over 44 rooms |
| Three.js geometry | Passed 42 roof ray selections covering 14 structures at 390, 768 and 1440 viewport configurations. Checked fit, overhead, focus, rotation, zoom, reset, three guided camera paths and listener disposal. Verified both reference images against production bytes |
| Scene size | 78 meshes, 101,438 triangles including instances, 7,243 instanced objects in the test scene. This describes complexity, not a frame-rate measurement |

## Outstanding verification

- The installed Edge and Chrome processes exited before a page opened due to the Windows crash-reporting process. The dedicated browser download and the temporary MongoDB test were stopped by automatic approval review after an unexplained connection attempt to dc.services.visualstudio.com. The connection remained blocked.
- Actual GPU/WebGL pixel output, frame rate, pointer/touch behavior and responsive browser layouts have **not** been confirmed for this build. React DOM and geometry tests do not substitute for these measurements. Prior Phase B results apply only to the earlier version.
- MongoDB connection, collection indexes, live queries and Mongo-backed workflow are unverified. No institutional credentials were used. The demonstrated persistence is the file adapter.

The startup and API tests can also be run directly from the extracted submission. The complete development suite needs npm ci.

## Reproduction after npm ci

~~~powershell
npm.cmd run build
npm.cmd run test:startup
npm.cmd run test:api
npm.cmd run test:ui
node tests/verify.mjs
npm.cmd run test:scene
npm.cmd run test:browser
~~~

The browser suite opens the installed Edge in temporary profiles, serves the production build on loopback, visits desktop, tablet and mobile widths and uses WebGL pixel readback and timed camera changes. Set BROWSER_CHANNEL to chrome for an installed Chrome instead. Set CAPTURE to 1 to save local screenshots in .recovery/qa. The browser suite needs access to the installed browser. No connection to an existing browser profile is required.

An optional `npm run test:mongo` suite starts a disposable MongoDB instance using mongodb-memory-server-core. Its first launch can require a large external binary download. Use only on an authorized test machine, or supply a previously installed test binary via MONGOMS_SYSTEM_BINARY. The normal demo and tests do not require this download.

## Limitations

- The demo file adapter is single-process and intended for modest sample data. Back it up before changing machines. Never run two demo servers or a seed rotation simultaneously against it.
- The API checks ownership, role and record revision. The ticket write, audit record and notifications are separate operations. A database interruption can leave delivery incomplete. Lists are paginated after role filtering in memory. Production scale needs database-side pagination, external file storage and a transactional delivery design.
- Recovery uses a manually issued code. Mail delivery, university SSO, institutional email verification, MFA, malware scanning and external monitoring are not configured. The faculty invitation is a shared configuration value. Do not deploy the classroom demo as a public service.
- The integrated workflow uses shared server records. Older sample screens retain browser-only fixtures for original interactions including bookings, preferences and exports. See Geography.md for model limits.
