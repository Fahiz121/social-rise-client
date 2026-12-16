# Social Rise — Client

Live Site: **https://social-rise-client.vercel.app**

Social Rise is a social-development event platform where communities discover, create, and join events that make a difference.

## Features

- **Email/password and Google authentication** built with BetterAuth, including password strength validation, session toasts, and a profile menu.
- **Protected event management** for creating, updating, and deleting events, with JWT-protected APIs and server-side ownership checks so users can only manage their own events.
- **Public upcoming events and event details** with future-date validation, responsive cards, loading skeletons, and clear empty/error states.
- **Join events and view joined events** — logged-in users can join an event once, and their joined events are displayed sorted by event date.
- **Home experience** with banner, feature highlights, six soonest upcoming events fetched from MongoDB with `.limit(6)`, static community gallery, newsletter design, and a footer with the new X logo.
- **Light and dark theme toggle**, consistent headings/buttons, non-blocking toast notifications (no browser alerts), and responsive layouts across all pages.

## Tech Stack

- Next.js 16 App Router, React 19, TypeScript (strict), Tailwind CSS v4
- shadcn/ui (`base-nova` style via `@base-ui/react`) and lucide icons
- BetterAuth + MongoDB adapter with JWT plugin
- Express + MongoDB backend in `D:\projects\express-server\social-rise`

## Local Development

### Client

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Environment variables (`.env`):

```env
MONGODB_URI=mongodb://...
NEXT_BACKEND_URL=http://localhost:8000
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=replace-with-a-long-random-secret
NEXT_PUBLIC_APP_URL=http://localhost:3000
# Optional: one social login provider (Google)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

### Server

```bash
cd D:\projects\express-server\social-rise
npm install
node index.js
```

Environment variables (`D:\projects\express-server\social-rise\.env`):

```env
MONGODB_URI=mongodb://...
CLIENT_URL=http://localhost:3000
PORT=8000
```

## API Overview

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/create-event` | JWT | Create an event owned by the logged-in user |
| `GET` | `/upcoming-events` | Public | List future events sorted by date |
| `GET` | `/recent-upcoming-events` | Public | Six soonest upcoming events (`.limit(6)`) |
| `GET` | `/upcoming-events/:id` | Public | Event details |
| `GET` | `/my-events` | JWT | Events created by the logged-in user |
| `PATCH` | `/upcoming-events/:id` | JWT + owner | Update an owned event |
| `DELETE` | `/upcoming-events/:id` | JWT + owner | Delete an owned event and its joins |
| `POST` | `/upcoming-events/:id/join` | JWT | Join an event using the logged-in user identity |
| `GET` | `/joined-events` | JWT | Joined events sorted by event date |

## Deployment

### Client (Vercel)

1. Import this repository into Vercel.
2. Set `MONGODB_URI`, `BETTER_AUTH_URL` (deployed site URL), `BETTER_AUTH_SECRET`, `NEXT_BACKEND_URL`, `NEXT_PUBLIC_BACKEND_URL`, `NEXT_PUBLIC_APP_URL`, and `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` if using Google login.
3. Deploy — `npm run build` is the default build command.
4. Update the Live Site link above with your final Vercel URL.

### Server (Render)

1. Create a Web Service from the Express server repository.
2. Build command: `npm install`; start command: `node index.js`.
3. Set `MONGODB_URI` and `CLIENT_URL` (your deployed Vercel URL).
4. Point the client's `NEXT_BACKEND_URL` and `NEXT_PUBLIC_BACKEND_URL` to the Render service URL.
