# Backend API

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
| `password` | Yes | At least 6 characters. The server stores a bcrypt hash, not the plain-text password. |

Example:

```json
{
  "fullName": {
    "firstname": "Taylor",
    "lastname": "Morgan"
  },
  "email": "taylor.morgan@example.com",
  "password": "example-password"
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
    "password": "example-password"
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
