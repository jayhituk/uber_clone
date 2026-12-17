# Backend API

Express + MongoDB + Socket.io backend for the ride-hailing app, supporting email-verified rider and captain accounts, fare estimation with live online captain availability, OpenStreetMap/Photon geocoding, OSRM live road routing with turn-by-turn steps, real-time two-way GPS tracking, and live ride status synchronization.

## Run the backend

The backend reads these environment variables:

| Variable | Required | Purpose |
| --- | --- | --- |
| `PORT` | No | HTTP port; defaults to `3000`. |
| `MONGO_URL` | Yes | MongoDB connection string. |
| `JWT_SECRET` | Yes | Secret used to sign and verify JWTs (also used to key HMAC hashes for verification codes and ride OTPs). |
| `RESEND_API_KEY` | Yes | Resend API key used to send verification emails. |
| `EMAIL_FROM` | No | Verified Resend sender address; defaults to `noreply@codingspark.in`. |
| `FRONTEND_URL` | No | Allowed Socket.io CORS origin; defaults to `*`. |
| `NOMINATIM_USER_AGENT` | No | Custom `User-Agent` header sent to Nominatim, Photon, and OSRM (include a contact email in production/dev, e.g. `RideBookingDev/1.0 (you@gmail.com)`); defaults to `UberClone/1.0 (+https://github.com/jayhituk/uber_clone)`. |

From the `backend` directory, install dependencies and start the server:

```bash
npm install
npm install socket.io # if not already installed
npm start
```

The app connects to MongoDB during startup and attaches Socket.io to the HTTP server in `server.js` via `initializeSocket(server)` from `socket.js`. Secrets must be supplied through environment variables and must not be committed to source control.

> **Windows PowerShell tip:** If `npm start` fails with `running scripts is disabled on this system`, run `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned` once, or use `npm.cmd start`. If port `3000` is already in use (`EADDRINUSE`), stop the previous Node process before restarting.

## Endpoint index

| Method | Endpoint | Authentication | Description |
| --- | --- | --- | --- |
| `GET` | `/home` | No | Basic health response (`Hello World`). |
| `POST` | `/users/register` | No | Create an unverified account and send a verification code. |
| `POST` | `/users/verify-email` | No | Verify a six-digit email code and issue a JWT. |
| `POST` | `/users/resend-verification` | No | Resend a verification code. |
| `POST` | `/users/login` | No | Validate credentials and issue a JWT only for verified users. |
| `POST` | `/users/logout` | Yes | Revoke the presented JWT and clear the cookie. |
| `GET` | `/users/profile` | Yes | Return the authenticated user's profile. |
| `GET` | `/rides/estimate?pickup=...&dropoff=...` | No | Calculate estimated fares and return real online, verified, unassigned captains sorted by distance from pickup. |
| `POST` | `/rides/create` | User JWT | Create a ride request and return its start code to the rider. |
| `GET` | `/rides/:rideId` | User JWT | Return a rider's ride along with assigned `captainInfo` and `captainLocation` (initial sync and 3s Socket.io fallback). |
| `POST` | `/rides/:rideId/complete-by-rider` | User JWT | Complete an in-progress ride from the rider side (`completedBy: "rider"`) and release the captain. |
| `POST` | `/captains/register` | No | Register a captain and vehicle, then send a verification code. |
| `POST` | `/captains/verify-email` | No | Verify a six-digit email code and issue a JWT. |
| `POST` | `/captains/resend-verification` | No | Resend a verification code. |
| `POST` | `/captains/login` | No | Validate credentials and issue a JWT only for verified captains. |
| `GET` | `/captains/profile` | Yes | Return the authenticated captain's profile. |
| `PATCH` | `/captains/status` | Yes | Set the authenticated captain's status to `active` or `inactive`. |
| `GET` | `/rides/available` | Captain JWT | List available rides and the captain's current ride. |
| `POST` | `/rides/:rideId/accept` | Captain JWT | Accept an available ride. |
| `POST` | `/rides/:rideId/cancel` | Captain JWT | Requeue an accepted ride before its start code is verified. |
| `POST` | `/rides/:rideId/verify-otp` | Captain JWT | Verify the rider's code and start the ride (`in_progress`). |
| `POST` | `/rides/:rideId/complete` | Captain JWT | Complete the in-progress ride (`completedBy: "captain"`). |
| `GET` | `/maps/autocomplete?input=...` | No | Return Photon/OpenStreetMap address predictions. |
| `GET` | `/maps/get-coordinates?address=...` | No | Geocode an address to `{ lat, lng }` via Nominatim (with Photon fallback). |
| `GET` | `/maps/get-distance-time?origin=...&destination=...` | No | Return driving distance and estimated duration. |
| `GET` | `/maps/get-route?originLat=...&originLng=...&destLat=...&destLng=...` | No | Return live driving distance, duration, Leaflet `[lat, lng]` road polyline, and turn-by-turn `steps`. |
| `POST` | `/captains/logout` | Yes | Revoke the presented captain JWT. |

> **Route ordering note:** In `routes/ride.routes.js`, define `GET /rides/:rideId` **after** `GET /rides/estimate` and `GET /rides/available`, otherwise Express will match `/estimate` or `/available` as `:rideId` and reject them with HTTP `400`.

## Fare estimates & live captain availability

`GET /rides/estimate?pickup=...&dropoff=...` uses the driving distance and duration to return fares for bike, auto, and car options. The server uses the same calculation when creating a ride, so the saved `ride.fare` is server-calculated rather than supplied by the client. Fares are rounded up to the next whole rupee. The response includes `distance` (`meters` and `kilometers`), `duration` (`seconds` and `minutes`), and the fare for each ride option. Created ride records retain the route distance and duration for the rider and captain.

Current per-kilometer rates:

| Ride option | Rate |
| --- | ---: |
| Uber Moto | ₹2/km |
| Auto | ₹3/km |
| Uber Go | ₹5/km |
| Premier | ₹5/km |
| Uber XL | ₹5/km |

Fare is calculated as `ceil(route distance in kilometers × rate)`. No base fare, minimum fare, time charge, toll, or waiting fee is currently applied.

The response also queries MongoDB for **real online captains** matching `{ status: 'active', isVerified: true, currentRide: null, 'vehicle.vehicleType': { $in: ['bike', 'auto', 'car'] } }`, sorted by distance from the geocoded pickup address (safe public fields only—never `email`, `password`, `socketId`, or raw coordinates):

- Top-level: `onlineCaptainsCount` and `onlineCaptains` (all online matching captains).
- Per ride option: `availableCaptainsCount`, `captainPreview` (nearest matching captain or `null`), and `availableCaptains` (all matching captains; no hardcoded cap or demo fallback).

Note that `Uber Go`, `Premier`, and `Uber XL` share `vehicleType: "car"`, so a single online car captain appears under each of those options while `onlineCaptainsCount` deduplicates captains.

Example response (`200 OK`):

```json
{
  "distance": {
    "meters": 19110,
    "kilometers": 19.11
  },
  "duration": {
    "seconds": 1440,
    "minutes": 24
  },
  "onlineCaptainsCount": 1,
  "onlineCaptains": [
    {
      "id": "<captain-id>",
      "fullName": { "firstname": "Rahul", "lastname": "Verma" },
      "vehicle": {
        "color": "red",
        "plateNumber": "MP 19 ZF 2525",
        "capacity": 3,
        "vehicleType": "auto"
      },
      "distanceFromPickupKm": 2.4
    }
  ],
  "rides": [
    {
      "name": "Auto",
      "vehicleType": "auto",
      "ratePerKilometer": 3,
      "fare": 58,
      "availableCaptainsCount": 1,
      "captainPreview": {
        "id": "<captain-id>",
        "fullName": { "firstname": "Rahul", "lastname": "Verma" },
        "vehicle": {
          "color": "red",
          "plateNumber": "MP 19 ZF 2525",
          "capacity": 3,
          "vehicleType": "auto"
        },
        "distanceFromPickupKm": 2.4
      },
      "availableCaptains": [
        {
          "id": "<captain-id>",
          "fullName": { "firstname": "Rahul", "lastname": "Verma" },
          "vehicle": {
            "color": "red",
            "plateNumber": "MP 19 ZF 2525",
            "capacity": 3,
            "vehicleType": "auto"
          },
          "distanceFromPickupKm": 2.4
        }
      ]
    }
  ]
}
```

> **Security note:** `GET /rides/estimate` is currently unauthenticated. For production deployments, consider protecting it with `authMiddleware` or masking vehicle plate numbers until a captain accepts a ride.

## Address suggestions, geocoding, and live routing

- `GET /maps/autocomplete?input=...` requests address predictions from Photon after the user enters at least three characters (`3`–`200` chars). Suggestions display OpenStreetMap attribution.
- `GET /maps/get-coordinates?address=...` uses Nominatim to geocode an address (`countrycodes: "in"`). Nominatim requests are queued to stay below one request per second (`1100` ms interval) and cached in memory for 24 hours (up to `1000` entries). If Nominatim fails, returns invalid data, or returns no results, the backend falls back to Photon geocoding automatically and logs detailed failure info (`status`, `code`, `message`). Do not use the public Nominatim service for autocomplete; use Photon for typeahead and review the [Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/).
- `GET /maps/get-distance-time?origin=...&destination=...` geocodes both addresses and requests a driving route from OSRM (`overview: "false"`). It returns `distance` (`meters`, `kilometers`) and `duration` (`seconds`, `minutes`).
- `GET /maps/get-route?originLat=...&originLng=...&destLat=...&destLng=...` accepts live numeric GPS coordinates directly (skipping geocoding) and calls OSRM with `overview: "full"`, `geometries: "geojson"`, `steps: true`, and `alternatives: false`. It converts GeoJSON `[lng, lat]` coordinates to Leaflet-ready `[lat, lng]` pairs and formats OSRM maneuvers (`depart`, `turn`, `fork`, `roundabout`, `rotary`, `merge`, `on ramp`, `off ramp`, `new name`, `continue`, `uturn`, `arrive`) into turn-by-turn `steps`.

### `GET /maps/get-route` query parameters

| Parameter | Required | Validation |
| --- | --- | --- |
| `originLat` | Yes | Float between `-90` and `90`. |
| `originLng` | Yes | Float between `-180` and `180`. |
| `destLat` | Yes | Float between `-90` and `90`. |
| `destLng` | Yes | Float between `-180` and `180`. |

Example response (`200 OK`):

```json
{
  "distance": {
    "meters": 5420.3,
    "kilometers": 5.42
  },
  "duration": {
    "seconds": 780.5,
    "minutes": 14
  },
  "polyline": [
    [12.9767, 77.5901],
    [12.9752, 77.5944]
  ],
  "steps": [
    {
      "type": "turn",
      "modifier": "left",
      "name": "17th Cross",
      "title": "Turn left",
      "target": "17th Cross",
      "distance": 320,
      "duration": 35,
      "bearingAfter": 90,
      "location": {
        "lat": 12.9752,
        "lng": 77.5944
      }
    }
  ]
}
```

The public OSRM demo server is for development and low-volume testing; production deployments should use a hosted routing provider or operate their own routing service.

## Authentication

Protected HTTP endpoints accept the JWT in either of these forms:

- The `token` cookie set by login.
- An `Authorization: Bearer <JWT>` request header.

If both are supplied, a non-empty `token` cookie takes precedence over the Bearer token. The Bearer scheme is case-insensitive. The middleware trims whitespace and removes matching single or double quotes surrounding the token.

User tokens expire after one hour; captain tokens expire after 12 hours. For protected requests, the middleware checks the token against the blacklist before verifying its signature and expiry with `JWT_SECRET`. Missing, blacklisted, invalid, or expired tokens are rejected with HTTP `401`. A token for an unverified account is rejected with HTTP `403`. Blacklist entries are configured to expire after 12 hours.

The user middleware attaches the account to `req.user`. Captain authentication attaches the account to `req.captain` and the normalized token to `req.authToken`; it also rejects tokens that do not identify an existing captain. Database errors are passed to Express's error handler.

Registration does not issue a JWT. The email-verification endpoint issues the JWT after successful verification. Captain login and verification return a JWT in the response body and do not set a cookie. Send the token as `Authorization: Bearer <JWT>` to captain profile, status, ride, and logout endpoints. Captain authentication also accepts the `token` cookie if a client supplies one.

Verification codes expire after five minutes, are stored as keyed hashes, and allow five attempts per code. Email delivery requires `RESEND_API_KEY`; configure `EMAIL_FROM` to a sender verified with Resend for production use.

## Real-time tracking & Socket.io

`socket.js` runs a Socket.io server on the same HTTP port as Express and powers two-way live Rider ↔ Captain GPS tracking plus instant ride status synchronization. Both the `User` and `Captain` schemas store `socketId` and `location: { lat, lng }`.

### Socket authentication handshake

Every connection must supply a valid, non-blacklisted JWT for a verified account and specify `role` as `'user'` or `'captain'`:

```javascript
import { io } from 'socket.io-client'

const socket = io('http://localhost:3000', {
  auth: {
    token: '<JWT>',
    role: 'user' // or 'captain'
  },
  transports: ['websocket', 'polling']
})
```

Tokens may also be passed via the `Authorization: Bearer <JWT>` header. On connect, the server saves `socketId` on the `User` or `Captain` document; on disconnect, it clears `socketId` back to `null`.

### Client-to-server events

| Event | Role | Payload | Behavior |
| --- | --- | --- | --- |
| `join-ride` | `user` or `captain` | `{ rideId }` | Joins room `ride:<rideId>` when the account owns or is assigned to that `accepted` or `in_progress` ride. |
| `update-location-captain` | `captain` | `{ location: { lat, lng }, rideId? }` | Validates coordinates, saves `captain.location`, and emits `captain-location-update` to the ride room and rider's `socketId`. |
| `update-location-rider` | `user` | `{ location: { lat, lng }, rideId? }` | Validates coordinates, saves `user.location`, and emits `rider-location-update` to the ride room and captain's `socketId`. |

### Server-to-client events

| Event | Recipients | Payload |
| --- | --- | --- |
| `captain-location-update` | Ride room & assigned rider | `{ rideId, captainId, location: { lat, lng }, updatedAt }` |
| `rider-location-update` | Ride room & assigned captain | `{ rideId, riderId, location: { lat, lng }, updatedAt }` |
| `ride-status-update` | Ride room, rider, & captain | `{ rideId, status, ride, updatedAt, ... }` |

`ride-status-update` extra fields by transition:

- **`requested` → `accepted`**: includes `captainInfo` (`id`, `fullName`, `vehicle`) and `captainLocation` (`{ lat, lng }` or `null`).
- **`accepted` → `requested`** (captain cancel or OTP expiry): includes `captainInfo: null`, `captainLocation: null`, and `reason` (`"captain_cancelled"` or `"otp_expired"`).
- **`accepted` → `in_progress`**: emitted when the captain verifies the rider's 6-digit start OTP.
- **`in_progress` → `completed`**: includes `completedBy` (`"captain"` or `"rider"`).

## Health

### `GET /home`

Returns HTTP `200` with the plain text response:

```text
Hello World
```

## Register a user

Creates an unverified user account, hashes the supplied password, and emails a six-digit verification code. No JWT is issued until the email is verified.

| Property | Value |
| --- | --- |
| Method | `POST` |
| Endpoint | `/users/register` |
| Default local URL | `http://localhost:3000/users/register` |
| Content type | `application/json` |

### Request body

Send a JSON object with the following fields:

| Field | Required | Rules |
| --- | --- | --- |
| `fullName` | Yes | Object containing `firstname`; `lastname` is optional. |
| `fullName.firstname` | Yes | At least 3 characters. |
| `fullName.lastname` | No | If supplied, at least 4 characters according to the user model. |
| `email` | Yes | Must be a valid email address and must be unique. |
| `password` | Yes | At least 6 alphanumeric characters, including one letter and one number. The server stores a bcrypt hash, not the plain-text password. |

Example:

```json
{
  "fullName": {
    "firstname": "Taylor",
    "lastname": "Morgan"
  },
  "email": "taylor.morgan@example.com",
  "password": "examplePassword123"
}
```

### Example request

```bash
curl -X POST http://localhost:3000/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": {
      "firstname": "Taylor",
      "lastname": "Morgan"
    },
    "email": "taylor.morgan@example.com",
    "password": "examplePassword123"
  }'
```

### Responses

#### `201 Created`

```json
{
  "message": "Verification code sent",
  "email": "taylor.morgan@example.com",
  "verificationRequired": true
}
```

Verify the code with `POST /users/verify-email` before signing in.

#### `400 Bad Request`

One or more request fields failed validation. The response contains an `errors` array.

#### `409 Conflict`

An account with the email already exists. If it is unverified, the response includes `verificationRequired: true`; use the resend-verification endpoint.

#### `500 Internal Server Error`

An unexpected server or database error occurred. A verification email delivery failure returns HTTP `503`; an account may already have been created, so use the resend-verification endpoint.

## Verify a user email

Submit the six-digit code sent to the registered address. A successful verification marks the account verified and returns the one-hour JWT.

| Property | Value |
| --- | --- |
| Method | `POST` |
| Endpoint | `/users/verify-email` |
| Content type | `application/json` |

```json
{
  "email": "taylor.morgan@example.com",
  "code": "123456"
}
```

An invalid, expired, or exhausted code returns HTTP `400`. Each code expires after five minutes and permits five verification attempts.

To request another code, send `POST /users/resend-verification` with `{"email":"taylor.morgan@example.com"}`. The response is intentionally generic to avoid disclosing whether an account exists.

## Log in

Checks the email and password. Only a verified user receives a one-hour JWT, which is set in an HTTP-only cookie and included in the JSON response.

| Property | Value |
| --- | --- |
| Method | `POST` |
| Endpoint | `/users/login` |
| Default local URL | `http://localhost:3000/users/login` |
| Content type | `application/json` |

### Request body

| Field | Required | Rules |
| --- | --- | --- |
| `email` | Yes | Must be a valid email address. |
| `password` | Yes | At least 6 characters. |

### Responses

#### `200 OK`

```json
{
  "message": "User logged in successfully",
  "token": "<JWT>",
  "user": {
    "_id": "<user-id>",
    "fullName": {
      "firstname": "Taylor",
      "lastname": "Morgan"
    },
    "email": "taylor.morgan@example.com",
    "isVerified": true,
    "__v": 0
  }
}
```

The response never includes the password hash or verification-code fields.

- `403 Forbidden`: Valid password, unverified email (`verificationRequired: true`).
- `400 Bad Request`: Validation errors array.
- `401 Unauthorized`: Invalid email or password.

## Log out

Revokes the JWT used for the request and clears the `token` cookie.

| Property | Value |
| --- | --- |
| Method | `POST` |
| Endpoint | `/users/logout` |
| Authentication | `token` cookie or `Authorization: Bearer <JWT>` |

Returns `200 OK` with `{"message":"Logged out successfully"}` or `401 Unauthorized`.

## Get the user profile

Returns the profile for the user identified by a valid JWT.

| Property | Value |
| --- | --- |
| Method | `GET` |
| Endpoint | `/users/profile` |
| Authentication | `token` cookie or `Authorization: Bearer <JWT>` |

Returns `200 OK` with `{ "user": { ... } }` (password excluded) or `401 Unauthorized`.

## Request a ride

An authenticated rider can request one of the listed vehicle types. The backend calculates the fare from the selected ride type and returns a six-digit start code in this response only. The code is stored as a keyed hash and is never returned to captains. It becomes valid when a captain accepts the ride and expires 15 minutes later.

| Property | Value |
| --- | --- |
| Method | `POST` |
| Endpoint | `/rides/create` |
| Authentication | `Authorization: Bearer <JWT>` |

```json
{
  "pickup": "Bangalore City Station",
  "dropoff": "MG Road",
  "rideName": "Uber Go",
  "pickupTime": "Pickup now"
}
```

Allowed `rideName` values: `Uber Moto`, `Auto`, `Uber Go`, `Premier`, and `Uber XL`. The `201 Created` response returns `{ message, ride, otp }`. Public `ride` objects include `completedBy` (`null`, `"captain"`, or `"rider"`).

## Get rider ride status

Returns the authenticated rider's ride along with the assigned captain's public summary and last saved GPS coordinates. The frontend calls this on mount and every 3 seconds as a fallback so `accepted`, `in_progress`, and `completed` transitions stay synced if a Socket.io event drops.

| Property | Value |
| --- | --- |
| Method | `GET` |
| Endpoint | `/rides/:rideId` |
| Authentication | User JWT (`Authorization: Bearer <JWT>` or `token` cookie) |

### Responses

- `200 OK`: `{ "ride": { ... }, "captainInfo": { ... } | null, "captainLocation": { "lat": ..., "lng": ... } | null }`
- `400 Bad Request`: Invalid MongoDB `rideId`.
- `404 Not Found`: No matching ride owned by the authenticated rider.

## Complete a ride as the rider

Once a ride is `in_progress`, either the assigned captain or the rider can end it. Ending from the rider side marks the ride `completed` with `completedBy: "rider"`, releases the captain (`currentRide: null`), and emits `ride-status-update` to both the captain and rider sockets.

| Property | Value |
| --- | --- |
| Method | `POST` |
| Endpoint | `/rides/:rideId/complete-by-rider` |
| Authentication | User JWT (`Authorization: Bearer <JWT>` or `token` cookie) |

### Responses

- `200 OK`: `{ "message": "Ride completed.", "ride": { ... } }`
- `404 Not Found`: No matching `in_progress` ride for the authenticated rider.
- `409 Conflict`: Ride has already been completed.

## Register a captain

Creates an unverified captain account and vehicle record, hashes the password, and emails a six-digit verification code. No JWT is issued until verification.

| Property | Value |
| --- | --- |
| Method | `POST` |
| Endpoint | `/captains/register` |
| Content type | `application/json` |

### Request body

| Field | Required | Rules |
| --- | --- | --- |
| `email` | Yes | Must be valid and use `@gmail.com`, `@icloud.com`, `@me.com`, or `@mac.com` (case-insensitive). |
| `password` | Yes | At least 6 characters and contains at least one letter and one number. Special characters are allowed. |
| `fullName.firstname` | Yes | At least 3 characters. |
| `fullName.lastname` | No | If supplied, at least 3 characters. |
| `vehicle.color` | Yes | At least 3 characters. |
| `vehicle.plateNumber` | Yes | At least 3 characters. |
| `vehicle.capacity` | Yes | Positive integer. |
| `vehicle.vehicleType` | Yes | One of `car`, `bike`, `auto`, `bus`, or `truck`. |

Returns `201 Created` (`{ message, email, verificationRequired: true }`), `400`, `409`, `503` (email delivery failure), or `500`.

## Verify a captain email

Submit `{ "email": "...", "code": "123456" }` to `POST /captains/verify-email`. Returns a 12-hour JWT and public captain profile. Codes expire after five minutes (five attempts max). Resend via `POST /captains/resend-verification`.

## Log in a captain

`POST /captains/login` validates credentials and returns a 12-hour JWT in the JSON body (does not set a cookie) only when `isVerified` is `true`.

- `200 OK`: `{ message, token, captain }`
- `403 Forbidden`: Email not verified (`verificationRequired: true`)
- `401 Unauthorized`: Invalid email or password
- `400 Bad Request`: Validation errors

## Get captain profile

`GET /captains/profile` (Captain JWT) returns `{ message, captain }` without the password hash, or `401 Unauthorized`.

## Update captain availability

`PATCH /captains/status` (Captain JWT) accepts `{"status":"active"}` or `{"status":"inactive"}`. A captain cannot go offline while assigned to an accepted or in-progress ride (`409 Conflict`).

## Captain ride lifecycle

- `GET /rides/available`: Returns up to 20 `requested` rides (when active) plus the captain's current `accepted` or `in_progress` ride.
- `POST /rides/:rideId/accept`: Assigns the ride (one active ride per captain), starts the 15-minute OTP window, and emits `ride-status-update` with `captainInfo` and `captainLocation`.
- `POST /rides/:rideId/verify-otp`: Accepts `{ "otp": "123456" }` (max 5 attempts within 15 minutes). Moves status to `in_progress` and emits `ride-status-update`.
- `POST /rides/:rideId/cancel`: Cancels an `accepted` ride before OTP verification, returns it to the queue (`ignoredBy` hides it from the canceling captain), and emits `ride-status-update` with `reason: "captain_cancelled"`.
- `POST /rides/:rideId/complete`: Completes an `in_progress` ride with `completedBy: "captain"`, releases the captain, and emits `ride-status-update` (returns `409` if already completed).

Expired unverified accepted rides automatically return to `requested` and emit `ride-status-update` with `reason: "otp_expired"`.

## Log out a captain

`POST /captains/logout` (Captain JWT) revokes the JWT and clears the `token` cookie. Returns `200 OK` (`{"message":"Captain logged out successfully"}`) or `401 Unauthorized`.

## Frontend integration notes (local testing)

- Set `VITE_BASE_URL=http://localhost:3000` in `frontend/.env` and install `socket.io-client` and `leaflet` in `frontend`.
- Optional: set `VITE_CARTO_API_KEY` in `frontend/.env` to use native CARTO Dark Matter tiles during navigation; without it, the map falls back to CSS dark-styled OpenStreetMap tiles.
- Both the rider and captain portals store their JWT under `localStorage.getItem('token')`. To test live Rider ↔ Captain tracking simultaneously on one machine, open the **Rider** in a normal browser window and the **Captain** in an **Incognito** window.
- Allow browser Location permission in both windows (or use Chrome DevTools → More tools → **Sensors** → Location override to simulate movement on a laptop).
- When live GPS is more than `20 km` from the route corridor, the navigation screen keeps showing the `Pickup → Dropoff` route, distance, and ETA by default (with a manual toggle to switch to `My GPS → Dropoff`). Arrival detection checks whether live GPS is within `150 m` of dropoff.
- After OTP verification (`in_progress`), both sides open the dark full-screen navigation map with turn-by-turn banners (from OSRM `steps`), compass/theme/voice/route-preview controls, a `Re-centre` pill, minimize/Home (`×`), and `End ride`.
- Rider status sync combines Socket.io with a 3-second `GET /rides/:rideId` fallback poll so state transitions (`accepted`, `in_progress`, `completed`) do not get stuck if a socket event drops; Captain polls `GET /rides/available` every 5 seconds.
- Modular frontend organization uses `src/utils/` (`mapHelpers.js`, `rideBookingHelpers.js`), `src/hooks/` (`useLiveLocation.js`, `useRideSync.js`, `useMapRoutes.js`, `useRideBooking.js`, `useCaptainDashboard.js`), and feature subfolders under `src/components/` (`conformRide/`, `map/`, `requestRide/`, `captain/`, `auth/`, `profile/`).
