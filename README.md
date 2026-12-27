# CampusConnect · Manav Rachna University

A React and TypeScript campus services application with an Express API. The submission contains the production frontend, the backend runtime packages, the original screens, the MRU reference images and the source for the integrated experience.

## Run the submission

Use Windows x64 with Node.js 26, tested on 26.13.1. Node 24.15+ is also suitable for the declared package engines. Extract the entire archive into a short path, such as C:\CampusConnect. Keep the folders together. Double-click **Start-CampusConnect.cmd** or run the following from the extracted root in PowerShell.

~~~powershell
node server/start.mjs demo
~~~

Open [CampusConnect](http://127.0.0.1:4180/) when the terminal prints the address. Keep the terminal open. Stop with Ctrl+C. Opening index.html from the file manager skips the API server. The production frontend and API share one port. The default demonstration does not need a database service or a network package installation.

**First login** — Use student@campus.test and the demo password printed in the terminal on first start. The password appears once. To issue a fresh one, stop the server, run `npm.cmd run seed:demo`, copy the new password, then start again. The seed command preserves tickets and rotates all six seeded accounts. See [Demo accounts](docs/Demo.md).

## Data and roles

| Mode | Storage | Usage |
| --- | --- | --- |
| demo | Local file in .campus-data/demo.json | Loopback only, single running process, samples included. Session key changes at restart. |
| mongo | MongoDB through Mongoose | Requires configuration. Startup fails if required secrets are absent or MongoDB cannot connect. |

The app signs users in with email and password. The server resolves the role from the account on each request. Eight-hour JWTs use an HttpOnly cookie. Logout and password reset invalidate existing tokens for that user. Browser tabs in the same profile share cookies. Use separate profiles for a multi-role demonstration.

Student and faculty accounts submit and track requests. Staff handle their assigned work. Supervisors assign, reassign, escalate and review resolutions. Administrators can also inspect accounts and audit entries and issue recovery codes. Faculty publish notices for their department. Supervisors and administrators can publish university-wide.

## Development

The ZIP includes the server runtime and the Socket.IO test client. To rebuild or run development tests, use an internet-connected system and install the versions in the lockfile.

~~~powershell
npm.cmd ci
npm.cmd run build
npm.cmd run demo
~~~

For frontend development, keep the API running on 4180, then run `npm.cmd run dev` in a second terminal and use the printed HTTP URL. Vite proxies /api and /socket.io. For submission use the Express URL, which serves the built frontend. After editing the UI, rebuild before using that URL. If port 4180 is occupied, set `$env:PORT="4181"` before launching the demo and open the new address.

## MongoDB setup

1. Copy .env.example to .env. Set CAMPUS_MODE=mongo and MONGODB_URI for a dedicated database. Set JWT_SECRET to a private random value. Generate one with `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"`. Keep secrets outside source control and the ZIP.
2. Set FACULTY_INVITE to a separate private invitation value to allow faculty registration in Mongo mode. Without it, public faculty registration is closed. Students can register directly. In production set NODE_ENV=production, serve HTTPS through a reverse proxy, set APP_ORIGIN to the exact public origin and forward WebSocket upgrades.
3. Run `npm.cmd run seed` for the reference catalogue and departments. Run `node server/start.mjs provision your-admin@example.edu admin` with the real administrator email. The CLI displays a generated password. Repeat for staff and supervisor using their own email and role. Run `npm.cmd start`.
4. For a separate **test** database only, ALLOW_DEMO_SEED=yes enables `npm.cmd run seed:mongo-demo` outside production. Remove that setting afterwards. Do not seed demonstration identities in a university directory.

## Project guide

| Folder | Contents |
| --- | --- |
| src/live | API client, protected navigation, dashboard, accounts, messages, complaint workflow |
| src/pages and src/components | Existing 22-screen interface and reusable indoor tools |
| pilot | Active MRU Three.js renderer, reference-traced geometry, campus explorer and design primitives |
| server | Express routing, models, storage adapters, seed, auth, Socket.IO and ticket policy |
| tests | API, React DOM, browser and original frontend regression checks |
| dist | Built assets served by Express |
| docs | [API](docs/API.md), [verification and limitations](docs/Testing.md), [campus sources](docs/Geography.md), [demo walkthrough](docs/Demo.md) and notices |

The supplied design review HTML is a self-contained reference document. It is separate from the integrated application. The local demo footer opens **Original screens** for the earlier booking, export, preference, navigation and other sample interactions. They use their original browser-local fixtures. Use the main workspace for shared records. The public 3D campus and campus plan use the MRU reconstruction.

## Before deployment

Review the limitations in docs/Testing.md. The submission is a demonstration. Use sample evidence only. Configure institutional identity verification, mail delivery, attachment scanning and storage, infrastructure monitoring, account provisioning policies and privacy controls before handling real student information.
