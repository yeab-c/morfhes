# Morfhes Backend API

Clean, production-ready backend for the Morfhes form builder application.

## Features

- **Authentication**: JWT-based auth with bcrypt password hashing
- **Security**: CORS, Helmet, rate limiting, SQL injection prevention (mongoSanitize)
- **Database**: MongoDB with optimized indexes
- **Validation**: Express-validator for input sanitization
- **Clean Architecture**: MVC pattern with organized structure

## Tech Stack

- Node.js + Express
- MongoDB + Mongoose
- JWT for authentication
- bcryptjs for password hashing

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables in `.env`:
```
MONGODB_URI=your_mongodb_connection_string
PORT=5000
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

3. Start the server:
```bash
npm run dev    # Development mode
npm start      # Production mode
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Forms
- `POST /api/forms` - Create form (protected)
- `GET /api/forms` - Get user's forms (protected)
- `GET /api/forms/:id` - Get form by ID (protected)
- `PUT /api/forms/:id` - Update form (protected)
- `DELETE /api/forms/:id` - Delete form (protected)
- `POST /api/forms/:id/duplicate` - Duplicate form (protected)
- `GET /api/forms/public/:slug` - Get form by slug (public)

### Responses
- `POST /api/responses/submit/:slug` - Submit response (public)
- `GET /api/responses/:formId` - Get form responses (protected)
- `DELETE /api/responses/:formId` - Clear responses (protected)

## Security Features

- JWT token authentication
- Password hashing with bcrypt
- Rate limiting (100 requests per 15 minutes)
- CORS protection
- Helmet for HTTP headers security
- MongoDB injection prevention
- Input validation and sanitization

## Database Indexes

Optimized indexes for:
- User email lookups
- Form queries by user and creation date
- Form slug lookups
- Response queries by form
