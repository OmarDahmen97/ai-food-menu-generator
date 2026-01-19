# AI Food Menu

AI-powered restaurant menu generator for Saudi Arabian hospitality industry. Built with FastAPI (Python 3.11) backend and Angular 20 frontend.

## Features

- AI-generated restaurant menus using Google Gemini
- User authentication with session management (max 5 sessions per user)
- Multiple cuisine types and regional customization
- Customizable branding (colors, fonts, logo)
- RTL support for Arabic language
- PDF export functionality
- Menu versioning and persistence

## Tech Stack

- **Backend:** Python 3.11, FastAPI, SQLAlchemy, SQLite
- **Frontend:** Angular 20, Tailwind CSS, TypeScript
- **AI:** Google Gemini API

## Project Structure

```
ai-food-menu/
├── backend/           # FastAPI backend
│   ├── app/
│   │   ├── api/       # API endpoints
│   │   ├── core/      # Security, constants
│   │   ├── models/    # SQLAlchemy models
│   │   ├── schemas/   # Pydantic schemas
│   │   └── services/  # Business logic
│   └── storage/       # File uploads
├── frontend/          # Angular 20 frontend
│   └── src/app/
│       ├── core/      # Services, guards, interceptors
│       ├── features/  # Feature components
│       └── layout/    # Layout components
└── README.md
```

## Prerequisites

- Python 3.11+
- Node.js 18+
- npm or pnpm
- Google Gemini API key

## Setup Instructions

### 1. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv .venv

# Activate virtual environment
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file and configure
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY and change SECRET_KEY

# Run the backend server
uvicorn app.main:app --reload
```

The backend will be available at `http://localhost:8000`
- API docs: `http://localhost:8000/api/docs`
- ReDoc: `http://localhost:8000/api/redoc`

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run the development server (with proxy to backend)
ng serve
```

The frontend will be available at `http://localhost:4200`

### 3. Production Build

```bash
# Build Angular for production
cd frontend
ng build --configuration production --output-path ../backend/static

# Run FastAPI serving static files
cd ../backend
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

## Environment Variables

Create a `.env` file in the `backend/` directory:

```env
# Application
DEBUG=false
SECRET_KEY=your-secure-random-secret-key

# Database
DATABASE_URL=sqlite+aiosqlite:///./food_menu.db

# JWT Settings
ACCESS_TOKEN_EXPIRE_MINUTES=15
REFRESH_TOKEN_EXPIRE_DAYS=7
MAX_SESSIONS_PER_USER=5

# Gemini AI
GEMINI_API_KEY=your-gemini-api-key

# File Storage
STORAGE_PATH=storage
MAX_UPLOAD_SIZE=10485760

# CORS
CORS_ORIGINS=["http://localhost:4200", "http://localhost:8000"]
```

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login and get JWT tokens
- `POST /api/v1/auth/logout` - Logout current session
- `POST /api/v1/auth/refresh` - Refresh access token
- `GET /api/v1/auth/sessions` - List active sessions
- `DELETE /api/v1/auth/sessions/{id}` - Revoke a session

### Menus
- `GET /api/v1/menus` - List user's menus
- `POST /api/v1/menus` - Create/save menu
- `GET /api/v1/menus/{id}` - Get menu details
- `PUT /api/v1/menus/{id}` - Update menu
- `DELETE /api/v1/menus/{id}` - Delete menu

### AI Generation
- `POST /api/v1/generate/menu` - Generate menu with AI
- `POST /api/v1/generate/image` - Generate dish image

## Session Management

Users can have a maximum of 5 active sessions. When a 6th login occurs, the oldest session is automatically revoked. Each session tracks:
- Device information
- IP address
- Creation time
- Last activity

## License

MIT
