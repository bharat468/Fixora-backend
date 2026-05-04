Fixora Backend API Endpoints

Base URL: http://localhost:3000/api

Auth
- POST /auth/register
- POST /auth/login
- POST /auth/reset-pin
- GET /auth/profile (Auth required)

Services
- GET /services
- GET /services/:id

Providers
- POST /providers/register (Auth required)
- GET /providers/service/:serviceId
- GET /providers/popular
- GET /providers/:id
- GET /providers/dashboard (Auth required)
- GET /providers/:providerId/services (Auth required)

Bookings
- POST /bookings (Auth required)
- GET /bookings/my-bookings (Auth required)
- GET /bookings/provider-bookings (Auth required)
- GET /bookings/:id (Auth required)
- PATCH /bookings/:id/status (Auth required)

System
- GET /
- GET /api/health
