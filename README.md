# HelpDesk Lite

A small MERN application where employees raise IT support tickets and admins track them from report to resolution.

**Live demo:** https://helpdesk-lite-5lds.onrender.com/ (free hosting, so the first load can take up to a minute)
**Repository:** https://github.com/Shubhammuthe22/HelpDesk-lite

## The problem
Support requests sent over chat get lost and have no owner or status. HelpDesk Lite turns each request into a ticket with a priority and a status that everyone can see.

## Features
- Register and log in (JWT authentication, bcrypt-hashed passwords)
- Two roles: **employee** (sees and manages only their own tickets) and **admin** (sees all tickets)
- Create, edit and delete tickets (title, description, priority)
- Status workflow: Open, In Progress, Resolved (changed by admins only)
- Search by title, filter by status, live status counts
- Validation and clear error messages on both client and server
- Responsive layout with a dashboard-style interface

## Technologies
MongoDB with Mongoose, Express 5, React 18 (Vite), Node.js, JSON Web Tokens, bcryptjs, helmet, express-rate-limit.

## Architecture
```
React (Vite)  --/api-->  Express  --Mongoose-->  MongoDB
                           |
   helmet + rate limit -> JWT auth -> role-based scope -> validation -> error handler
```
```
server/src   index.js  app.js  auth.js  tickets.js  models.js  makeAdmin.js
server/test  api.test.js
client/src   main.jsx  Login.jsx  Tickets.jsx  api.js  style.css
```
Key design decisions:
- The role is never read from the request body, so users cannot make themselves admin. Admins are created with a script.
- Permissions are enforced on the server: employees can only query their own tickets, and only admins change status.
- Only whitelisted fields can be written, and search input is escaped before it is used in a regex.
- Login input must be plain text, which blocks NoSQL operator injection.
- In production, Express serves the built React app, so the whole app runs as one service.

## API
| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/auth/register | Create an account |
| POST | /api/auth/login | Log in and receive a token |
| GET | /api/tickets | List tickets (query: status, priority, search) |
| POST | /api/tickets | Create a ticket |
| PATCH | /api/tickets/:id | Edit a ticket, or change its status (admin) |
| DELETE | /api/tickets/:id | Delete a ticket |

## Setup and installation
Requirements: Node.js 20.6+ and MongoDB (local or Atlas).
```
git clone https://github.com/Shubhammuthe22/HelpDesk-lite.git
cd HelpDesk-lite/server
npm install
cp .env.example .env
cd ../client
npm install
```
Edit `server/.env` and set `MONGO_URI` and `JWT_SECRET`.

## Running the application
```
cd server && npm run dev      # terminal 1, API on the PORT set in .env
cd client && npm run dev      # terminal 2, app on http://localhost:5173
```
If you change `PORT` in `.env`, update the proxy target in `client/vite.config.js` to match.

To create an admin, register normally, then run:
```
cd server && npm run make-admin -- you@example.com
```
and log in again.

Production: from the project root, `npm run build && npm start` serves the API and the built React app together (set `NODE_ENV=production`).

## Testing
`cd server && npm test` runs API tests covering: authentication required for tickets, password length rule, and rejection of non-text login input.

Manual workflows tested: registration and login, ticket create/edit/delete, search and filters, an employee being unable to see another employee's tickets, and admin status changes. I also tested the deployed version.


## AI development experience
I used AI assistance in two ways. I reviewed and ran all of the code and can explain it.
1. **Initial scaffold:** a general AI assistant generated the first version of the project structure and interface. I then read through it, ran it, tested it and modified it.
2. **Code0 (VS Code extension):** I used Code0 (via OpenRouter, free model) to understand the code, review its security and improve it. Its answers were treated as suggestions to check, not as facts.

### Code0 tasks
| # | Task | What I asked | How it helped | What I verified myself | Outcome |
|---|---|---|---|---|---|
| 1 | Understand the code | Explain how a ticket goes from the React form to MongoDB | Gave a clear step-by-step flow with links to the relevant files | Read `tickets.js`, `auth.js` and `app.js`. Found that `scope` limits listing, editing and deleting, not creating (creation is safe because `createdBy` comes from the token), that `requireAuth` is defined in `auth.js`, and that validation comes from the Mongoose schema | I can now explain the full request flow |
| 2 | Security review | Review `auth.js` and `tickets.js` and list issues by severity, without editing files | Returned 15 findings with suggested fixes | Checked each against the code. Accepted: rate limiting on auth routes and security headers. Rejected: the "status enum bypass" (Mongoose already validates it on save), the missing JWT_SECRET check (`index.js` already refuses to start without it), the "ticket existence leak" (the 404 messages are identical) and the ReDoS claim (search input is escaped) | Added `express-rate-limit` and `helmet`; tests and the app still passed |


Screenshots of these sessions: `screenshots/Code0explain.png` and `screenshots/Code0explain2.png`.

![Code0 explanation](screenshots/Code0explain.png)
![Code0 security review](screenshots/Code0explain2.png)

## Problems I solved while building
- **Port 5000 refused connections on macOS:** AirPlay Receiver uses that port. I moved the API to port 5001 and updated the Vite proxy.
- **MongoDB would not install through Homebrew:** the tap had to be trusted first (`brew trust mongodb/brew`).
- **Render build failed with a missing package.json:** the deployment files were not in the pushed commit, so I added them and pushed again.

## Known limitations
- No pagination, comments, email notifications or password reset
- The login token is stored in localStorage, which is exposed to XSS (httpOnly cookies would be safer)
- Database workflows have no automated tests, only manual testing
- The free hosting plan sleeps when idle