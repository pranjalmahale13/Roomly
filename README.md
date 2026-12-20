# Roomly — Workspace & Meeting Room Booking

Roomly is a MERN-stack workspace reservation application. It helps a team discover meeting spaces, request a room for a time slot, and review or approve reservations. It was designed as a distinct resource-booking product, not as a task or to-do manager.

## Features

- Browse meeting spaces with location, capacity, amenities and hourly rate.
- Search rooms by name, location or amenity.
- Request a reservation with attendee details, purpose and start/end times.
- Validate email, required fields, future start time, end time and room capacity.
- Prevent overlapping reservations for the same room (cancelled reservations do not block a slot).
- Review reservations and filter by status or search term.
- Approve pending reservations or cancel confirmed reservations.
- Dashboard metrics and upcoming reservations.
- Seed four example rooms automatically when the database is empty.

## Technology

- MongoDB + Mongoose
- Node.js + Express.js
- React 18 + Vite
- Lucide React icons

## Architecture

```text
Roomly-MERN/
├── client/
│   └── src/
│       ├── App.jsx             # React pages, booking form and API interactions
│       ├── main.jsx            # React entry point
│       └── style.css           # Responsive interface styles
└── server/
    ├── config/db.js            # MongoDB connection
    ├── controllers/            # Room and booking business logic
    ├── middleware/             # 404 and centralized error handling
    ├── models/                  # Room and Booking schemas
    ├── routes/                  # REST API route definitions
    └── server.js                # Express setup and sample data seeding
```

## Prerequisites

- Node.js 18 or later
- npm
- MongoDB running locally, or a MongoDB Atlas connection string

## Setup and run

1. Clone the repository and open the project folder.
2. Configure the backend:

   ```bash
   cd server
   npm install
   cp .env.example .env
   ```

3. Edit `server/.env` and set `MONGO_URI` to your local MongoDB URL or Atlas connection string. The default local URL is `mongodb://127.0.0.1:27017/roomly`.
4. Start the API in one terminal:

   ```bash
   cd server
   npm run dev
   ```

5. In a second terminal, start the React app:

   ```bash
   cd client
   npm install
   npm run dev
   ```

6. Open the Vite URL shown in the terminal (normally `http://localhost:5173`). The API runs on `http://localhost:5000`.

Optional client environment variable: create `client/.env` with `VITE_API_URL=http://localhost:5000/api` if your API is hosted elsewhere. Set `CLIENT_URL` in the server environment to the frontend origin for CORS.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API health check |
| GET | `/api/dashboard` | Dashboard counts and upcoming reservations |
| GET | `/api/rooms` | List active rooms; supports `search` and `minCapacity` |
| POST | `/api/rooms` | Create a room |
| GET | `/api/bookings` | List bookings; supports `status` and `search` |
| POST | `/api/bookings` | Create a booking after validation and overlap check |
| PATCH | `/api/bookings/:id/status` | Change status to Pending, Confirmed or Cancelled |

### Example booking request

```json
{
  "room": "ROOM_MONGODB_ID",
  "bookedBy": "Alex Morgan",
  "email": "alex@example.com",
  "purpose": "Product planning",
  "startAt": "2027-01-15T09:00:00.000Z",
  "endAt": "2027-01-15T10:00:00.000Z",
  "attendees": 4
}
```

## Testing checklist

Run the app with a reachable MongoDB database and verify these workflows manually:

1. `GET /api/health` returns `{ "status": "ok", "service": "Roomly API" }`.
2. First startup inserts the four sample rooms; later startups do not duplicate them.
3. Browse rooms and search by a room name, location or amenity.
4. Submit a valid future booking and confirm it appears in the bookings list and dashboard counts.
5. Submit an invalid email, past start time, end time before start time, or attendee count above room capacity; the API should return a validation error.
6. Submit an overlapping booking for the same room; the API should return HTTP 409. An overlapping booking in a different room should be accepted.
7. Approve a pending booking and cancel a confirmed booking; confirm the status updates.
8. Request a non-existent route and confirm a JSON 404 response.

There is currently no automated test suite. These are manual acceptance checks and should be executed before submission. API errors are returned as JSON with a `message` field.

## Known limitations

- This assessment version does not implement authentication or role-based authorization. The admin controls are demonstration UI, not protected admin functions.
- Room creation is exposed as an API endpoint but not yet surfaced in the frontend.
- Booking conflict checks are application-level checks; for high-concurrency production use, add transactional/locking safeguards and stronger database-level booking guarantees.
- Time display uses the browser's local timezone. Production deployment should standardize the workspace timezone.
- No payment processing, recurring reservations, email notifications or automated tests are included.

## Screenshots / demo

Add screenshots of the running Overview, Explore spaces and Bookings screens here before submitting. A short screen recording showing a room search, successful booking, overlap rejection and approval flow is also recommended.

## AI development tool — Code0

The assessment requires Code0 usage. Use the Code0 VS Code extension during your own development and document only work you actually performed with it. Suggested activities to carry out and verify:

1. **Project understanding:** Ask Code0 to explain the React-to-Express request flow. Independently trace `client/src/App.jsx`, the Express routes and controllers; record any corrections you made.
2. **Mongoose schema review:** Ask Code0 to review the Room and Booking schemas for required fields and validation. Verify the constraints in the model files and test invalid requests.
3. **Booking conflict logic:** Ask Code0 to inspect the overlap condition (`existing.startAt < requested.endAt` and `existing.endAt > requested.startAt`). Independently test overlapping, adjacent and different-room reservations.
4. **Error handling:** Ask Code0 to review API validation and centralized error responses. Test bad input, unknown IDs and unknown routes with the browser or an API client.
5. **Frontend refinement:** Ask Code0 to review responsive layout and form usability. Test the interface at desktop and mobile widths and record the changes you accepted or rejected.

**Important:** These are suggested Code0 activities, not a claim that they have already been completed. After using Code0, replace this note with an honest short log: prompt/task, suggestion received, what you independently checked, and the final outcome. Do not claim Code0 usage that did not happen.

## Submission checklist

- [ ] Add your screenshots and/or demo recording.
- [ ] Execute the manual testing checklist and fix any issues found.
- [ ] Use Code0 and replace the suggested activities with your actual development log.
- [ ] Add your public GitHub repository URL to your submission email.
