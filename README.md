# ScoutPro AI

An AI-powered sports talent scouting platform. Upload player performance videos and generate scouting reports across technical, physical, tactical and mental dimensions.

## Features

- **Video upload** — players upload performance videos for analysis
- **AI-powered scouting reports** — Google Gemini (gemini-2.0-flash) analyzes video frames and generates technical, physical, tactical and mental assessments
- **Player & report management** — MongoDB models for players, reports and analysis
- **REST API** — Express backend with `/api/players`, `/api/analysis`, `/api/reports` routes

## Tech stack

**Frontend:** React  
**Backend:** Node.js, Express, Mongoose (MongoDB)  
**AI:** Google Gemini (`@google/generative-ai`), with OpenAI Vision as backup  
**Media:** ffmpeg for frame extraction

## Project structure

```text
backend/
  controllers/   analysisController, playerController, reportController
  models/        Player, Report
  routes/        analysisRoutes, playerRoutes, reportRoutes
  services/      geminiService
  uploads/       stored video uploads
  server.js
frontend/        React frontend
```

## Run locally

```bash
# Backend
cd backend
npm install
# create .env with MONGODB_URI, GEMINI_API_KEY, (optional OPENAI_API_KEY)
npm start   # Express server (default port 5000)

# Frontend
cd ../frontend
npm install
npm start
```

Set `MONGODB_URI` to your MongoDB Atlas or local MongoDB instance.
