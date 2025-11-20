# Authentication API Documentation

## Overview

ClariFi uses JWT (JSON Web Tokens) for stateless authentication. Access tokens expire in 15 minutes, and refresh tokens last 7 days.

## Endpoints

### POST /api/auth/login

Authenticate a user and receive access/refresh tokens.

**Request:**

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@clarifi.com",
    "password": "admin123"
  }'
```

**Request Body:**

```json
{
  "email": "string (required)",
  "password": "string (required)"
}
```

**Response (200 OK):**

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "cluid-123",
    "email": "admin@clarifi.com",
    "firstName": "Admin",
    "lastName": "User",
    "role": "ADMIN",
    "isActive": true,
    "lastLoginAt": "2024-11-04T00:00:00.000Z",
    "createdAt": "2024-11-03T18:00:00.000Z",
    "updatedAt": "2024-11-04T00:00:00.000Z"
  }
}
```

**Response (401 Unauthorized):**

```json
{
  "error": {
    "status": 401,
    "message": "Invalid email or password",
    "code": "LOGIN_FAILED"
  }
}
```

---

### POST /api/auth/refresh

Get new access token using refresh token.

**Request:**

```bash
curl -X POST http://localhost:3001/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }'
```

**Request Body:**

```json
{
  "refreshToken": "string (required)"
}
```

**Response (200 OK):**

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... (new)",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... (same)",
  "user": {
    "id": "cluid-123",
    "email": "admin@clarifi.com",
    "firstName": "Admin",
    "lastName": "User",
    "role": "ADMIN",
    "isActive": true,
    "lastLoginAt": "2024-11-04T00:00:00.000Z",
    "createdAt": "2024-11-03T18:00:00.000Z",
    "updatedAt": "2024-11-04T00:00:00.000Z"
  }
}
```

**Response (401 Unauthorized):**

```json
{
  "error": {
    "status": 401,
    "message": "Invalid refresh token",
    "code": "REFRESH_FAILED"
  }
}
```

---

### GET /api/auth/profile

Get current authenticated user's profile. Requires valid access token.

**Request:**

```bash
curl -X GET http://localhost:3001/api/auth/profile \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Response (200 OK):**

```json
{
  "user": {
    "userId": "cluid-123",
    "email": "admin@clarifi.com",
    "role": "ADMIN"
  }
}
```

**Response (401 Unauthorized):**

```json
{
  "error": {
    "status": 401,
    "message": "Invalid or expired token",
    "code": "UNAUTHORIZED"
  }
}
```

---

### POST /api/auth/logout

Logout current user. Requires valid access token.

**Request:**

```bash
curl -X POST http://localhost:3001/api/auth/logout \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Response (200 OK):**

```json
{
  "message": "Logged out successfully"
}
```

**Response (401 Unauthorized):**

```json
{
  "error": {
    "status": 401,
    "message": "Missing or invalid authorization header",
    "code": "UNAUTHORIZED"
  }
}
```

---

## Authentication Headers

All protected endpoints require the `Authorization` header with a Bearer token:

```
Authorization: Bearer <accessToken>
```

Example:

```bash
curl -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  http://localhost:3001/api/auth/profile
```

## Token Structure

### Access Token

- **Expiry**: 15 minutes
- **Usage**: Sent with each API request in `Authorization: Bearer` header
- **Payload**:
  ```json
  {
    "userId": "cluid-123",
    "email": "admin@clarifi.com",
    "role": "ADMIN",
    "iat": 1698970800,
    "exp": 1698971700
  }
  ```

### Refresh Token

- **Expiry**: 7 days
- **Usage**: Only used to get new access token via `/api/auth/refresh`
- **Payload**:
  ```json
  {
    "userId": "cluid-123",
    "email": "admin@clarifi.com",
    "role": "ADMIN",
    "iat": 1698970800,
    "exp": 1699575600
  }
  ```

## Error Codes

| Code | Status | Description |
|------|--------|-------------|
| `LOGIN_FAILED` | 401 | Invalid email or password |
| `UNAUTHORIZED` | 401 | Missing, invalid, or expired token |
| `REFRESH_FAILED` | 401 | Invalid refresh token |
| `INVALID_REQUEST` | 400 | Missing required fields |

## User Roles

- **ADMIN** - Full system access
- **BRANCH_MANAGER** - Manage branch operations
- **LOAN_OFFICER** - Process loans
- **BROKER** - Broker partner access
- **BORROWER** - Borrower self-service

## Best Practices

### Frontend

```javascript
// 1. Store tokens
localStorage.setItem('accessToken', response.accessToken);
localStorage.setItem('refreshToken', response.refreshToken);

// 2. Send with requests
const headers = {
  'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
};

// 3. Handle token expiry
if (error.status === 401) {
  // Refresh token
  const refresh = await fetch('/api/auth/refresh', {
    method: 'POST',
    body: JSON.stringify({ refreshToken: localStorage.getItem('refreshToken') })
  });
  
  if (refresh.ok) {
    // Retry original request
  } else {
    // Redirect to login
  }
}

// 4. Clear on logout
localStorage.removeItem('accessToken');
localStorage.removeItem('refreshToken');
```

### Backend

```typescript
// Use auth middleware for protected routes
router.post('/protected-action', authMiddleware, (req, res) => {
  console.log(req.user.userId); // User info available
  res.json({ success: true });
});
```

## Demo Credentials

### Admin

```
Email: admin@clarifi.com
Password: admin123
Role: ADMIN
```

### Loan Officer

```
Email: sarah.johnson@clarifi.com
Password: loan123
Role: LOAN_OFFICER
```

### Borrower

```
Email: john.smith@clarifi.com
Password: borrower123
Role: BORROWER
```

## Testing with curl

### 1. Login

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@clarifi.com",
    "password": "admin123"
  }' \
  | jq .
```

### 2. Extract and use token

```bash
TOKEN="<accessToken from login>"

curl -X GET http://localhost:3001/api/auth/profile \
  -H "Authorization: Bearer $TOKEN" \
  | jq .
```

### 3. Refresh token

```bash
REFRESH_TOKEN="<refreshToken from login>"

curl -X POST http://localhost:3001/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d "{\"refreshToken\": \"$REFRESH_TOKEN\"}" \
  | jq .
```
