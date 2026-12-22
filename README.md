# HelpDesk Lite
A small app where a team raises and tracks IT support tickets.

## Features
Register and log in; create, edit, delete, search and filter tickets; status counts; admins manage all tickets, employees only their own.

## Technologies
MongoDB (Mongoose), Express, React (Vite), Node.js, JWT, bcrypt.

## Architecture
React -> REST API (auth check, permissions) -> Mongoose -> MongoDB.
`server/src`: models, auth, tickets, app. `client/src`: screens and API helper.

## Setup and run
Needs Node 20.6+ and MongoDB (local or Atlas).

    cd server && npm install && cp .env.example .env   # edit .env
    npm run dev
    cd client && npm install && npm run dev            # second terminal

Open http://localhost:5173. To make an admin: `cd server && npm run make-admin -- you@example.com`.
Tests: `cd server && npm test` (login and input checks only).

## Screenshots
TODO: add login, employee view and admin view.

## Known limitations
No pagination, comments, password reset or login rate limiting. Token is kept in localStorage. Database workflows are not covered by automated tests.

## AI development experience
TODO: describe the AI tools used, including any help with the initial code.

## Code0 tasks (3 to 5)
TODO: for each, record the request, how it helped, what I verified and the outcome.
