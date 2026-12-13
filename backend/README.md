# Backend API

## Run the backend

The backend reads these environment variables:

| Variable | Required | Purpose |
| --- | --- | --- |
| `PORT` | No | HTTP port; defaults to `3000`. |
| `MONGO_URL` | Yes | MongoDB connection string. |
| `JWT_SECRET` | Yes | Secret used to sign and verify one-hour JWTs. |

From the `backend` directory, install dependencies and start the server:

```bash
npm install
npm start
```

The app connects to MongoDB during startup. The connection string and JWT
secret should be supplied through environment variables and must not be
committed to source control.

## Endpoint index

| Method | Endpoint | Authentication | Description |
| --- | --- | --- | --- |
| `GET` | `/home` | No | Basic health response (`Hello World`). |
| `POST` | `/users/register` | No | Create an account. |
| `POST` | `/users/login` | No | Validate credentials, issue a JWT, and set an HTTP-only cookie. |
| `POST` | `/users/logout` | Yes | Revoke the presented JWT and clear the cookie. |
| `GET` | `/users/profile` | Yes | Return the authenticated user's profile. |
| `POST` | `/captains/register` | No | Register a captain and vehicle, and issue a JWT. |
| `POST` | `/captains/login` | No | Validate captain credentials and issue a JWT. |
| `GET` | `/captains/profile` | Yes | Return the authenticated captain's profile. |
| `POST` | `/captains/logout` | Yes | Revoke the presented captain JWT. |

## Authentication

Protected endpoints accept the JWT in either of these forms:

- The `token` cookie set by login.
- An `Authorization: Bearer <JWT>` request header.

If both are supplied, a non-empty `token` cookie takes precedence over the
Bearer token. The Bearer scheme is case-insensitive. The middleware trims
whitespace and removes matching single or double quotes surrounding the token.

User tokens expire after one hour; captain tokens expire after 12 hours.
For protected requests, the middleware checks the token against the blacklist
before verifying its signature and expiry with `JWT_SECRET`. Missing,
blacklisted, invalid, or expired tokens are rejected with HTTP `401`.
Blacklist entries are configured to expire after 12 hours.

The user middleware attaches the account to `req.user`. Captain authentication
attaches the account to `req.captain` and the normalized token to
`req.authToken`; it also rejects tokens that do not identify an existing
captain. Database errors are passed to Express's error handler.

User registration returns a token in the response body but does not set the
authentication cookie. Use the Bearer header with that token, or log in to
receive the cookie.

Captain registration and login return a JWT in the response body and do not
set a cookie. Send the token as `Authorization: Bearer <JWT>` to captain
profile and logout endpoints. Captain authentication also accepts the `token`
cookie if a client supplies one.

## Health

### `GET /home`

Returns HTTP `200` with the plain text response:

```text
Hello World
```

## Register a user

Creates a user account, hashes the supplied password, and returns a JWT.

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

The account was created. The response includes a JWT that expires after one hour.

```json
{
  "message": "User created successfully",
  "token": "<JWT>",
  "user": {
    "_id": "<user-id>",
    "fullName": {
      "firstname": "Taylor",
      "lastname": "Morgan"
    },
    "email": "taylor.morgan@example.com",
    "password": "<bcrypt hash>",
    "__v": 0
  }
}
```

**Security note:** The current implementation includes the bcrypt password hash in the `user` response. Although this is not the plain-text password, it is sensitive and should not be returned to clients. Remove it from the response before using this endpoint in production.

#### `400 Bad Request`

One or more request fields failed validation. The response contains an `errors` array.

```json
{
  "errors": [
    {
      "type": "field",
      "value": "not-an-email",
      "msg": "Invalid email address",
      "path": "email",
      "location": "body"
    }
  ]
}
```

#### `500 Internal Server Error`

An unexpected server or database error occurred. For example, a duplicate email violates the unique email index. The app does not currently define a custom error response format, so the error body may vary.

## Log in

Checks the email and password, issues a one-hour JWT, and sets the JWT in an
HTTP-only cookie. The token is also included in the JSON response.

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

```json
{
  "email": "taylor.morgan@example.com",
  "password": "examplePassword123"
}
```

### Example request

```bash
curl -i -X POST http://localhost:3000/users/login \
  -c cookies.txt \
  -H "Content-Type: application/json" \
  -d '{
    "email": "taylor.morgan@example.com",
    "password": "examplePassword123"
  }'
```

### Responses

#### `200 OK`

The response includes the token in the JSON body and sets the `token` cookie.
The cookie is HTTP-only and is marked secure when `NODE_ENV=production`.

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
    "password": "<bcrypt hash>",
    "__v": 0
  }
}
```

**Security note:** The login query explicitly selects the password field, and
the current response includes the bcrypt hash in `user`. The hash is sensitive
and should be removed from the response before using this endpoint in
production.

#### `400 Bad Request`

An invalid email or a password shorter than 6 characters returns an `errors`
array, as described for registration.

#### Invalid credentials or server errors

The service throws an error for an unknown email or incorrect password. There
is no application-level error handler defining a stable status or response
body for these errors; they reach Express's default error handler. Unexpected
database errors follow the same default handling.

## Log out

Revokes the JWT used for the request and clears the `token` cookie. The
endpoint requires a valid, non-revoked token.

| Property | Value |
| --- | --- |
| Method | `POST` |
| Endpoint | `/users/logout` |
| Default local URL | `http://localhost:3000/users/logout` |
| Request body | None |
| Authentication | `token` cookie or `Authorization: Bearer <JWT>` |

### Example request

When using the login cookie:

```bash
curl -i -X POST http://localhost:3000/users/logout \
  -b cookies.txt \
  -c cookies.txt
```

When using a Bearer token:

```bash
curl -i -X POST http://localhost:3000/users/logout \
  -H "Authorization: Bearer <JWT>"
```

### Responses

#### `200 OK`

```json
{
  "message": "Logged out successfully"
}
```

#### `401 Unauthorized`

The token is missing, invalid, expired, or already revoked.

## Get the user profile

Returns the profile for the user identified by a valid JWT.

| Property | Value |
| --- | --- |
| Method | `GET` |
| Endpoint | `/users/profile` |
| Default local URL | `http://localhost:3000/users/profile` |
| Authentication | `token` cookie or `Authorization: Bearer <JWT>` |

### Example request

```bash
curl -i http://localhost:3000/users/profile \
  -H "Authorization: Bearer <JWT>"
```

The login cookie can be used instead by sending it with `-b cookies.txt`.

### Responses

#### `200 OK`

The response contains the user without the password field:

```json
{
  "user": {
    "_id": "<user-id>",
    "fullName": {
      "firstname": "Taylor",
      "lastname": "Morgan"
    },
    "email": "taylor.morgan@example.com",
    "__v": 0
  }
}
```

#### `401 Unauthorized`

The token is missing, invalid, expired, or revoked. The response is:

```json
{
  "message": "Access denied User not authenticated"
}
```

## Register a captain

Creates a captain account and its vehicle record, hashes the password, and
returns a 12-hour JWT. The token is returned in the JSON body; no cookie is
set.

| Property | Value |
| --- | --- |
| Method | `POST` |
| Endpoint | `/captains/register` |
| Default local URL | `http://localhost:3000/captains/register` |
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

Example:

```json
{
  "email": "captains@gmail.com",
  "password": "captains@123",
  "fullName": {
    "firstname": "Casey",
    "lastname": "cap"
  },
  "vehicle": {
    "color": "blue",
    "plateNumber": "ABC123",
    "capacity": 4,
    "vehicleType": "car"
  }
}
```

### Example request

```bash
curl -i -X POST http://localhost:3000/captains/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "captains@gmail.com",
    "password": "captains@123",
    "fullName": {
      "firstname": "Casey",
      "lastname": "cap"
    },
    "vehicle": {
      "color": "blue",
      "plateNumber": "ABC123",
      "capacity": 4,
      "vehicleType": "car"
    }
  }'
```

### Responses

#### `201 Created`

The captain was registered successfully. The response does not include the
password or its hash.

```json
{
  "message": "Captain registered successfully",
  "token": "<12-hour JWT>",
  "captain": {
    "_id": "<captain-id>",
    "fullName": {
      "firstname": "Casey",
      "lastname": "cap"
    },
    "email": "captains@gmail.com",
    "status": "inactive",
    "vehicle": {
      "color": "blue",
      "plateNumber": "ABC123",
      "capacity": 4,
      "vehicleType": "car"
    },
    "__v": 0
  }
}
```

#### `400 Bad Request`

Validation failures return an `errors` array. A duplicate email returns:

```json
{
  "message": "Captain with this email already exists"
}
```

Password values are hidden in validation errors.

#### `500 Internal Server Error`

Unexpected database or server errors are passed to Express's default error
handler; the application does not currently define a custom error response.

## Log in a captain

Validates captain credentials and returns a 12-hour JWT. The token is returned
in the JSON body; login does not set a cookie.

| Property | Value |
| --- | --- |
| Method | `POST` |
| Endpoint | `/captains/login` |
| Default local URL | `http://localhost:3000/captains/login` |
| Content type | `application/json` |

### Request body

Send the captain's registered `email` and `password`. Email must use one of
the allowed domains listed under [Register a captain](#register-a-captain).
The password must be at least 6 characters and contain a letter and a number.

```json
{
  "email": "captains@gmail.com",
  "password": "captains@123"
}
```

### Example request

```bash
curl -i -X POST http://localhost:3000/captains/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "captains@gmail.com",
    "password": "captains@123"
  }'
```

### Responses

#### `200 OK`

```json
{
  "message": "Captain logged in successfully",
  "token": "<12-hour JWT>",
  "captain": {
    "_id": "<captain-id>",
    "fullName": {
      "firstname": "Casey",
      "lastname": "cap"
    },
    "email": "captains@gmail.com",
    "status": "inactive",
    "vehicle": {
      "color": "blue",
      "plateNumber": "ABC123",
      "capacity": 4,
      "vehicleType": "car"
    },
    "__v": 0
  }
}
```

The password hash is not included in the response.

#### `400 Bad Request`

Invalid request fields return an `errors` array. Unknown email addresses or
incorrect passwords return:

```json
{
  "message": "Invalid email or password"
}
```

## Get captain profile

Returns the profile belonging to the captain identified by a valid JWT.

| Property | Value |
| --- | --- |
| Method | `GET` |
| Endpoint | `/captains/profile` |
| Default local URL | `http://localhost:3000/captains/profile` |
| Authentication | `token` cookie or `Authorization: Bearer <JWT>` |

### Example request

```bash
curl -i http://localhost:3000/captains/profile \
  -H "Authorization: Bearer <JWT>"
```

### Responses

#### `200 OK`

The captain object excludes the password:

```json
{
  "message": "Captain profile retrieved successfully",
  "captain": {
    "_id": "<captain-id>",
    "fullName": {
      "firstname": "Casey",
      "lastname": "cap"
    },
    "email": "captains@gmail.com",
    "status": "inactive",
    "vehicle": {
      "color": "blue",
      "plateNumber": "ABC123",
      "capacity": 4,
      "vehicleType": "car"
    },
    "__v": 0
  }
}
```

#### `401 Unauthorized`

The token is missing, invalid, expired, revoked, or does not identify an
existing captain. The response is:

```json
{
  "message": "Access denied Captain not authenticated"
}
```

## Log out a captain

Revokes the JWT used for the request and clears the `token` cookie. A valid
captain JWT is required.

| Property | Value |
| --- | --- |
| Method | `POST` |
| Endpoint | `/captains/logout` |
| Default local URL | `http://localhost:3000/captains/logout` |
| Request body | None |
| Authentication | `token` cookie or `Authorization: Bearer <JWT>` |

### Example request

```bash
curl -i -X POST http://localhost:3000/captains/logout \
  -H "Authorization: Bearer <JWT>"
```

### Responses

#### `200 OK`

```json
{
  "message": "Captain logged out successfully"
}
```

#### `401 Unauthorized`

The token is missing, invalid, expired, or already revoked.
