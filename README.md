# ScoutPro - AI Talent Identification System

MERN stack application for AI-powered sports scouting and talent identification. Upload player performance videos and get comprehensive scouting reports with metrics, strengths, weaknesses, and training recommendations.

## Features

- **Video Analysis**: Upload player videos for AI-powered performance analysis
- **Comprehensive Reports**: Get detailed metrics across technical, physical, tactical, and mental dimensions
- **Player Management**: Track multiple players and their analysis history
- **Report Comparison**: Compare multiple players side-by-side
- **Demo Mode**: Pre-analyzed sample players for testing without API costs

## Tech Stack

- **Frontend**: React, React Router, Recharts, React Dropzone
- **Backend**: Node.js, Express, MongoDB (Mongoose)
- **AI**: Google Gemini API (free tier: 60 req/min, 1M tokens/day)
- **Storage**: Local file storage for videos (configurable for S3)

## Quick Start

### 1. Clone and Install

```bash
cd scoutpro
npm run install-all
```

### 2. Configure Environment

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env`:
```
MONGODB_URI=mongodb://localhost:27017/scoutpro
GEMINI_API_KEY=your_gemini_api_key_here
PORT=5000
```

**Get your free Gemini API key**: https://makersuite.google.com/app/apikey

### 3. Start MongoDB

```bash
# Windows
mongod

# Or use MongoDB Atlas (cloud) - update MONGODB_URI in .env
```

### 4. Run Development Server

```bash
npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## API Endpoints

### Analysis
- `POST /api/analysis/video` - Upload and analyze video
- `POST /api/analysis/demo` - Get demo analysis

### Players
- `GET /api/players` - List all players
- `GET /api/players/:id` - Get player details
- `POST /api/players` - Create player
- `PUT /api/players/:id` - Update player
- `DELETE /api/players/:id` - Delete player
- `GET /api/players/search?query=&sport=` - Search players

### Reports
- `GET /api/reports` - List all reports
- `GET /api/reports/:id` - Get report details
- `GET /api/reports/player/:playerId` - Get player reports
- `POST /api/reports/compare` - Compare reports
- `DELETE /api/reports/:id` - Delete report

## Project Structure

```
scoutpro/
├── backend/
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Express middleware
│   ├── models/           # Mongoose models
│   ├── routes/           # API routes
│   ├── services/         # Business logic (Gemini API)
│   ├── uploads/          # Video storage
│   ├── server.js         # Entry point
│   └── .env              # Environment config
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   ├── services/     # API calls
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
└── package.json
```

## How It Works

1. **Video Upload**: Users upload player performance videos (MP4, MOV, AVI up to 100MB)
2. **AI Analysis**: Backend sends video to Google Gemini API for analysis
3. **Report Generation**: AI returns structured JSON with ratings, metrics, strengths, weaknesses
4. **Data Storage**: Player profiles and reports stored in MongoDB
5. **Visualization**: Frontend displays radar charts, score cards, and recommendations

## Demo Mode

Without a Gemini API key, the app runs in demo mode with pre-analyzed sample players:
- Rahul Kumar (Cricket Batsman) - Rating 8.5/10
- Priya Singh (Football Midfielder) - Rating 7.8/10
- Arjun Patel (Badminton Singles) - Rating 8.2/10

## Deployment

### Backend
```bash
cd backend
# Set production env vars
NODE_ENV=production
npm start
```

### Frontend Build
```bash
cd frontend
npm run build
# Serve build/ folder with any static server
```

## License

MIT
