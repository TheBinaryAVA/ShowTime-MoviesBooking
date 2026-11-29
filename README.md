
**A full-stack movie ticket booking app built with the MERN stack**

Browse movies · pick seats · pay with Stripe · get email confirmations · manage everything from an admin dashboard
---

## 📑 Table of Contents
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [One-time Service Setup](#-one-time-service-setup)

## ✨ Features

**For users**
- Sign up / log in with email, phone number or Google (Clerk, with multi-session support)
- Browse now-showing movies, details, cast, trailers and recommendations
- Save favorite movies
- Choose date → time → seats (up to 5), then pay securely with Stripe
- Unpaid seats are held for **10 minutes**, then released automatically
- "Pay Now" button on pending bookings; full booking history
- Email notifications: booking confirmation, reminder ~8 hours before the show, new-show announcements

**For admins**
- Dashboard with total bookings, revenue, active shows and users
- Add shows from TMDB's now-playing list with multiple dates/times and price
- View all shows and all bookings

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS v4, React Router, Axios, Lucide, react-player, react-hot-toast |
| Backend | Node.js, Express, Mongoose |
| Database | MongoDB Atlas |
| Auth | [Clerk](https://clerk.com) |
| Background jobs | [Inngest](https://inngest.com) (user sync, seat release, emails, cron reminders) |
| Payments | [Stripe](https://stripe.com) Checkout + webhooks |
| Movie data | [TMDB API](https://www.themoviedb.org/documentation/api) |
| Email | Nodemailer + [Brevo](https://brevo.com) SMTP |
| Hosting | Vercel |

## 📁 Project Structure

```
quickshow/
├── client/                 # React + Vite frontend
│   ├── public/
│   └── src/
│       ├── components/     # Navbar, MovieCard, DateSelect, admin/…
│       ├── context/        # AppContext (global state + API helpers)
│       ├── lib/            # time/date formatters
│       └── pages/          # Home, Movies, MovieDetails, SeatLayout, MyBookings, admin/…
└── server/                 # Express API
    ├── configs/            # MongoDB + Nodemailer
    ├── controllers/        # show, booking, admin, user, stripe webhooks
    ├── inngest/            # background functions
    ├── middleware/         # admin protection
    ├── models/             # User, Movie, Show, Booking
    └── routes/
```

## 🚀 Getting Started

**Prerequisites:** Node.js 18+, and accounts for MongoDB Atlas, Clerk, Inngest, TMDB, Stripe and Brevo.

```bash
# 1. Clone
git clone https://github.com/<your-username>/quickshow.git
cd quickshow

# 2. Backend
cd server
cp .env.example .env      # fill in your keys
npm install
npm run server            # → http://localhost:3000

# 3. Frontend (new terminal)
cd client
cp .env.example .env      # fill in your keys
npm install
npm run dev               # → http://localhost:5173
```

Local helpers:
```bash
# Inngest dev server
npx inngest-cli@latest dev -u http://localhost:3000/api/inngest

# Stripe webhook forwarding
stripe listen --forward-to localhost:3000/api/stripe
```

## 🔐 Environment Variables

**`server/.env`**

| Variable | Description |
|---|---|
| `MONGODB_URI` | Atlas connection string, no trailing `/` (the `quickshow` db name is appended) |
| `CLERK_PUBLISHABLE_KEY` / `CLERK_SECRET_KEY` | Clerk API keys |
| `INNGEST_SIGNING_KEY` / `INNGEST_EVENT_KEY` | Inngest keys |
| `TMDB_API_KEY` | TMDB **API Read Access Token** |
| `STRIPE_PUBLISHABLE_KEY` / `STRIPE_SECRET_KEY` | Stripe keys (test mode) |
| `STRIPE_WEBHOOK_SECRET` | Signing secret of the Stripe webhook endpoint |
| `SMTP_USER` / `SMTP_PASS` | Brevo SMTP login / key |
| `SENDER_EMAIL` | Verified sender address |

**`client/.env`**

| Variable | Description |
|---|---|
| `VITE_CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| `VITE_BASE_URL` | Backend URL (e.g. `http://localhost:3000`, no trailing slash) |
| `VITE_CURRENCY` | Currency symbol shown in the UI (e.g. `$`) |
| `VITE_TMDB_IMAGE_BASE_URL` | `https://image.tmdb.org/t/p/original` |

> Never commit `.env` files — they are already in `.gitignore`.

## 🛠 One-time Service Setup

1. **Admin role** – Clerk Dashboard → Users → your user → *Private metadata* → `{ "role": "admin" }`, then open `/admin`.
2. **Clerk → Inngest user sync** – Clerk Dashboard → Configure → Webhooks → *Inngest* integration; enable `user.created`, `user.updated`, `user.deleted`.
3. **Inngest app sync** – after deploying the backend: Inngest Dashboard → Apps → *Sync new app* → `https://<backend>.vercel.app/api/inngest`.
4. **Stripe webhook** – Stripe Dashboard → Developers → Webhooks → endpoint `https://<backend>.vercel.app/api/stripe`, event `checkout.session.completed`.
5. **Test payment** – card `4242 4242 4242 4242`, any future expiry, any CVC.


