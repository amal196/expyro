# Expyro

Smart food inventory and expiry tracking app (MERN). It helps households see what is about to expire and how much food gets thrown away.

**Live demo:** https://frontend-gamma-murex-ig157om1to.vercel.app/
(The backend runs on a free plan, so the first request after a quiet period can take up to a minute.)

## Features

- Register, log in, log out, and reset a forgotten password by email
- A private inventory for each user: add, edit, delete, search, filter and sort
- Expiry status calculated from the date: safe, expiring soon (today to 3 days) or expired
- In-app alerts with read/unread state and no duplicate alerts
- Mark food as consumed or discarded, and view waste by category
- Works on desktop and mobile

## Tech stack

- **Frontend:** React, Vite, React Router, Axios, CSS
- **Backend:** Node.js, Express, Mongoose
- **Database:** MongoDB Atlas
- **Auth:** JWT in an httpOnly cookie, passwords hashed with bcryptjs
- **Email:** Brevo API
- **Hosting:** Vercel (frontend), Render (backend)

## Design decisions

- **Dates are stored as `YYYY-MM-DD` strings** and "today" is taken in `Asia/Kolkata`, so a UTC server does not shift expiry dates.
- **Expiry status is never stored.** It is calculated on each response, so it cannot go stale.
- **Data isolation:** every product query matches both the record id and the logged-in user's id.
- **Duplicate alerts** are blocked by a unique index on user and alert key.
- **The token is in an httpOnly cookie**, so page scripts cannot read it. Vercel forwards `/api` to the backend, which keeps the cookie same-site.
- **Password reset links** work once and expire in 30 minutes. Only a hash of the token is stored.

## Run locally

Requires Node.js 20.19 or newer and a MongoDB connection string.

```bash
# backend
cd backend
npm install
# create .env using .env.example as the guide
npm run dev

# frontend, in a second terminal
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Without `BREVO_API_KEY`, the reset link is printed in the backend terminal.

## Limitations

- Alerts appear only inside the app. There are no push or email alerts.
- Analytics count products, not quantities.
- Changing the password does not log out other devices.
- Users cannot delete their account from the app yet.
- There are no automated tests in this repository yet.
