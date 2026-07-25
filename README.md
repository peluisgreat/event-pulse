# EventPulse

**An Intelligent Event Attendance Prediction and Management Platform for Small and Medium Event Organizers in Kenya**

Built for APT3065 — Concept Note: EventPulse combines standard event/ticket management (create events, register attendees, send reminders) with an **explainable attendance-prediction engine** that forecasts how many *registered* users will actually *show up*, based on each attendee's engagement signals and historical attendance rate.

---

## Tech stack (per the Concept Note's feasibility assessment)

| Layer | Technology |
|---|---|
| Frontend | React.js (Vite) + Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | MongoDB (Mongoose ODM) |
| Auth | JWT + bcrypt |
| Charts | Recharts |
| Version control | Git / GitHub |

## Project structure

```
eventpulse/
├── backend/                 # Node.js + Express REST API
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/               # User, Event, Registration (Mongoose schemas)
│   ├── routes/
│   ├── utils/predictionEngine.js   # the attendance-prediction module
│   ├── server.js
│   └── package.json
└── frontend/                 # React (Vite) + Tailwind CSS SPA
    ├── src/
    │   ├── api/api.js
    │   ├── components/
    │   ├── context/AuthContext.jsx
    │   ├── pages/
    │   └── App.jsx
    ├── tailwind.config.js
    └── package.json
```

## How the prediction engine works

`backend/utils/predictionEngine.js` implements a **transparent weighted-scoring model** (chosen over a black-box ML model because the 11-week MVP has limited historical event data to train on — see Concept Note §5). For each registrant it scores:

- historical attendance rate (35%)
- reminder-email engagement (25%)
- explicit RSVP confirmation (20%)
- event-page revisit frequency (10%)
- proximity of registration date to the event (10%)

These per-registrant probabilities are summed to forecast total attendance for an event, and compared against venue capacity. `trainWeights()` is left as a documented extension point to swap in a trained logistic-regression model once enough completed events with real check-in data accumulate.

## Getting started locally

### 1. Backend

```bash
cd backend
cp .env.example .env     # fill in MONGO_URI and JWT_SECRET
npm install
npm run dev               # starts on http://localhost:5000
```

You need a MongoDB connection string — the free tier of [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) works well and matches the Concept Note's zero-budget constraint.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                # starts on http://localhost:3000
```

### 3. Try it out

1. Register an account and choose the **organizer** role.
2. Create an event with a venue capacity.
3. Register a second (attendee) account and sign up for the event.
4. As the organizer, open **Dashboard** to see registrations vs. predicted attendance.

## API overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in, returns JWT |
| GET | `/api/events` | List/search/filter events |
| POST | `/api/events` | Create event (organizer) |
| GET | `/api/events/:id/forecast` | Recalculate attendance forecast |
| POST | `/api/registrations/:eventId` | Register for an event |
| PATCH | `/api/registrations/:id/engagement` | Log an engagement signal |
| PATCH | `/api/registrations/:id/check-in` | Check in an attendee |
| GET | `/api/dashboard/summary` | Organizer analytics summary |

## Publishing this to GitHub

I can't create or host a GitHub repository on your behalf — that requires your own GitHub account. Here's how to push this exact codebase in under a minute:

```bash
cd eventpulse
git init
git add .
git commit -m "Initial commit: EventPulse MVP scaffold"
git branch -M main
git remote add origin https://github.com/<your-username>/eventpulse.git
git push -u origin main
```

Then create the repo first at https://github.com/new (name it `eventpulse`, don't initialize with a README so the push above doesn't conflict).

## Roadmap (aligned to the 11-week timeline in the Concept Note)

- [x] Weeks 1–4: requirements, design, auth + event CRUD scaffolding
- [x] Weeks 4–7: registration flow, dashboards, prediction engine
- [ ] Weeks 6–7: refine prediction weights against pilot data
- [ ] Weeks 8–9: testing (target ≥75% forecast accuracy, ≥100 concurrent users)
- [ ] Weeks 9–11: documentation and final submission

## License

MIT — see `LICENSE`.
