# 🎬 QuickShow – MERN Movie Ticket Booking App

Full-stack movie ticket booking app: browse movies, pick a date/time/seats, pay with Stripe, get email confirmations, and manage everything from an admin dashboard.

**Stack:** React (Vite) + Tailwind CSS v4 · Node/Express · MongoDB (Mongoose) · Clerk (auth) · Inngest (background jobs) · Stripe (payments) · TMDB API (movie data) · Nodemailer + Brevo SMTP (emails) · Vercel (hosting)

## Features
- Sign up / login with email, phone or Google (Clerk, multi-session supported)
- Movie list, details, cast, favorites, recommendations, trailers
- Date → time → seat selection (max 5 seats), Stripe checkout
- Unpaid seats are held for **10 minutes**, then released automatically (Inngest)
- "Pay now" on My Bookings for pending payments
- Emails: booking confirmation, reminder ~8h before the show, new-show announcements
- Admin dashboard: stats, add shows (from TMDB now-playing), list shows, list bookings

## Project structure
```
quickshow/
├── client/   # React + Vite frontend
└── server/   # Express API + Inngest functions
```

## 1. Get your API keys
| Service | What you need |
|---|---|
| [MongoDB Atlas](https://www.mongodb.com/atlas) | Connection string (`mongodb+srv://user:pass@cluster.mongodb.net`, no trailing `/`) |
| [Clerk](https://clerk.com) | Publishable key + Secret key |
| [Inngest](https://inngest.com) | Event key + Signing key |
| [TMDB](https://www.themoviedb.org/settings/api) | **API Read Access Token** |
| [Stripe](https://stripe.com) | Publishable + Secret key (test mode), webhook secret |
| [Brevo](https://brevo.com) | SMTP login + SMTP key, and a verified sender email |

## 2. Run locally
```bash
# backend
cd server
cp .env.example .env     # fill in the values
npm install
npm run server           # http://localhost:3000

# frontend (new terminal)
cd client
cp .env.example .env     # fill in the values
npm install
npm run dev              # http://localhost:5173
```

For Inngest locally run `npx inngest-cli@latest dev -u http://localhost:3000/api/inngest`.
For Stripe webhooks locally: `stripe listen --forward-to localhost:3000/api/stripe`.

## 3. One-time service setup
1. **Admin role (Clerk):** Clerk Dashboard → Users → your user → *Private metadata* → `{ "role": "admin" }`. Then open `/admin`.
2. **Clerk ↔ Inngest (user sync):** Clerk Dashboard → Configure → Webhooks → Inngest integration → connect your Inngest account and enable events `user.created`, `user.updated`, `user.deleted`. (Users are copied into MongoDB by Inngest.)
3. **Inngest app sync:** after deploying the backend, Inngest Dashboard → Apps → *Sync new app* → `https://<your-backend>.vercel.app/api/inngest`.
4. **Stripe webhook:** Stripe Dashboard → Developers → Webhooks → add endpoint `https://<your-backend>.vercel.app/api/stripe`, event `checkout.session.completed`; copy the signing secret into `STRIPE_WEBHOOK_SECRET`.
5. **Test card:** `4242 4242 4242 4242`, any future date, any CVC.

## 4. Deploy to Vercel (two projects, same GitHub repo)
**Backend**
1. Vercel → *Add New Project* → import repo → **Root Directory: `server`** → Framework: *Other*.
2. Add all variables from `server/.env.example` → Deploy.

**Frontend**
1. Vercel → *Add New Project* → import the same repo → **Root Directory: `client`** → Framework: *Vite*.
2. Add variables from `client/.env.example` (`VITE_BASE_URL` = your backend URL, no trailing slash) → Deploy.

Then complete steps 3 and 4 above with the deployed backend URL. If you change env vars, redeploy.

## Push to GitHub
```bash
cd quickshow
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

## Notes
- The video's downloadable asset pack (hero photo, dummy data) isn't included; this project ships its own logo/favicon/hero background (`client/public`, `client/src/assets`) and gets all real data from TMDB. Drop in your own images any time.
- Trailers on the home page come from each movie's TMDB YouTube trailer, saved when the show is added.
- Prices use `VITE_CURRENCY` for display, but Stripe charges in USD.
