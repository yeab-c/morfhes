# Morfhes - Modern Form Builder

A powerful, user-friendly form builder with a clean interface and robust backend.

## Features

### Frontend
- 🎨 Modern, responsive UI with dark mode support
- 🔄 Real-time form preview
- 🎯 Drag-and-drop form builder
- 📱 Multi-device preview (desktop, tablet, mobile)
- 🎨 Theme customization
- ⚡ Optimistic UI updates
- 🔐 JWT authentication

### Backend
- 🔒 Secure JWT authentication
- 🛡️ Rate limiting & CORS protection
- 💾 MongoDB with optimized indexes
- ✅ Input validation & sanitization
- 🚀 RESTful API design
- 📊 Response analytics

## Tech Stack

### Frontend
- React + TypeScript
- Vite
- TanStack Router
- Zustand (state management)
- Tailwind CSS
- Framer Motion
- dnd-kit (drag and drop)

### Backend
- Node.js + Express
- MongoDB + Mongoose
- JWT authentication
- bcryptjs
- Express Validator
- Helmet, CORS, Rate Limiting

## Project Structure

```
├── src/                    # Frontend source
│   ├── components/        # React components
│   ├── pages/            # Page components
│   ├── lib/              # Utilities, types, API client
│   └── context/          # React context providers
├── backend/               # Backend source
│   └── src/
│       ├── controllers/  # Route controllers
│       ├── models/       # Mongoose models
│       ├── routes/       # API routes
│       ├── middleware/   # Express middleware
│       └── config/       # Configuration files
└── public/               # Static assets
```

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB Atlas account or local MongoDB
- Git

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```env
MONGODB_URI=your_mongodb_connection_string
PORT=5000
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

4. Start the backend:
```bash
npm run dev    # Development
npm start      # Production
```

### Frontend Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```env
VITE_API_URL=http://localhost:5000/api
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:5173](http://localhost:5173)

## API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Forms
- `POST /api/forms` - Create form
- `GET /api/forms` - Get user's forms
- `GET /api/forms/:id` - Get form by ID
- `PUT /api/forms/:id` - Update form
- `DELETE /api/forms/:id` - Delete form
- `POST /api/forms/:id/duplicate` - Duplicate form
- `GET /api/forms/public/:slug` - Get public form

### Responses
- `POST /api/responses/submit/:slug` - Submit response (public)
- `GET /api/responses/:formId` - Get responses (protected)
- `DELETE /api/responses/:formId` - Clear responses (protected)

## Security Features

- JWT token-based authentication
- Password hashing with bcrypt (12 rounds)
- Rate limiting (100 requests per 15 minutes)
- CORS protection
- Helmet for HTTP security headers
- MongoDB injection prevention
- Input validation and sanitization
- SQL injection prevention through Mongoose ODM

## Database Indexes

Optimized indexes for performance:
- User: email lookup
- Form: userId + createdAt, slug
- Response: formId + submittedAt

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - feel free to use this project for learning or commercial purposes.

## Acknowledgments

- Built with modern web technologies
- Inspired by Typeform, Google Forms, and Tally
