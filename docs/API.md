# CampusConnect REST API

Base path `/api` on the same origin as the frontend. Use JSON, header `X-Campus: 1` and `Content-Type: application/json` for mutations. Keep the HttpOnly session cookie between requests. The login response contains the public user profile. Client-supplied privilege fields are ignored or rejected.

## Endpoints

| Method and path | Access | Operation |
| --- | --- | --- |
| GET /health, /meta | Public | Active storage mode, catalogue of departments and valid categories, statuses, priorities and roles |
| POST /auth/register | Public | name, email, password, department, role student or faculty. Mongo faculty also need invite |
| POST /auth/login | Public | email and password |
| POST /auth/forgot | Public | email. Records a recovery request if the account exists. Always returns the same instructions |
| POST /auth/reset | Public | code and new password. Invalidates active sessions |
| GET /auth/me | Signed in | Account profile |
| POST /auth/logout | Signed in | Empty JSON object. Revokes current sessions |
| PATCH /profile | Signed in | name, plus office and hours for faculty |
| GET /users | Admin | Paginated sanitized profiles |
| POST /users/:id/recovery | Admin | Generate a one-time code. Deliver privately after verifying identity |
| GET /audit | Admin | Paginated activity, newest first |
| GET /faculty | Signed in | Faculty directory and office information |
| GET /staff | Supervisor or admin | Staff IDs and open workloads |
| GET /dashboard | Signed in | Role-scoped counts and recent tickets |
| GET /complaints | Signed in | Own requests, assigned work or all tickets, according to role. Optional q, status |
| POST /complaints | Student or faculty | title, description, location, category, priority, optional evidence |
| GET /complaints/:id | Participant or manager | Details with append-only activity entries and revision |
| GET /complaints/:id/evidence | Participant or manager | Download one evidence file |
| POST /complaints/:id/actions | Role and state dependent | action, revision, note, staff for assignment |
| GET /announcements, /announcements/:id | Signed in | Filter by audience and department. The author also sees their post |
| POST /announcements | Faculty, supervisor or admin | title, body, priority, department and audience. Empty scope fields mean all. Faculty must specify their own department |
| GET /notifications | Signed in | Personal paginated history with unread count |
| PATCH /notifications/:id, /notifications/all | Signed in | Mark own notification or all personal notifications read. Send {} |
| GET /departments, /buildings, /floors, /rooms | Signed in | Paginated reference data with q, building and floor filters. Simulation identifiers have sim- prefixes |

List endpoints accept page starting at 1 and limit up to 100, default 25. The result includes items, total, page and limit. Faculty and staff directories return arrays. Errors contain a message. Expect 400 for invalid fields, 401 for missing or expired sessions, 403 for forbidden actions, 404 for missing or inaccessible tickets, 409 for duplicates or stale revisions, 413 for large bodies, 415 for missing mutation headers and 429 for authentication throttling.

## Ticket example

~~~json
{
  "title": "Display fault",
  "description": "The projector does not receive a signal.",
  "location": "Block D",
  "category": "Audiovisual",
  "priority": "Medium"
}
~~~

An optional evidence object contains name and data (base64 only, without a data URL prefix). Files are limited to one PDF, JPEG or PNG of up to 2 MiB. Uploads are signature-checked. The API returns only metadata except at the protected download endpoint.

| Action | Actor | Result |
| --- | --- | --- |
| request | Owner | Request escalation once with a note |
| escalate | Supervisor or admin | Urgent priority and formal escalation |
| assign | Supervisor or admin | Assign or reassign to a staff ID before review |
| accept | Assigned staff | Assigned → In progress |
| progress | Assigned staff | In progress with note |
| complete | Assigned staff | In progress → Review with resolution notes |
| return | Supervisor or admin | Review → In progress with a reason |
| approve | Supervisor or admin | Review → Resolved, final |

Send the revision returned by the most recent read. For example, the first assignment of a new ticket to the seeded technician would use `{"revision":0,"action":"assign","staff":"demo-staff"}`. Concurrent writes to the same revision are rejected. Reassignment updates the current assignee and retains earlier assignments in the history.

## Socket.IO

Connect to the same origin at /socket.io using the signed cookie. The server determines the account room. The client receives notification and read events and refreshes the affected views. The HTTP history remains available after a disconnect. JWT expiry and logout close sockets. A client cannot select another account's room.
