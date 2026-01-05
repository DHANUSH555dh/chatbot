# Customer Review Sentiment Analysis Project

## Overview
This is a full-stack web application for customer review sentiment analysis with automatic response generation.

## Tech Stack
- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Backend:** Node.js with Express.js
- **Sentiment Analysis:** Custom lexicon-based module

## Project Structure
- `public/` - Frontend files (HTML, CSS, JavaScript)
- `server.js` - Express server with REST API
- `sentiment.js` - Sentiment analysis module

## How to Run
1. Install dependencies: `npm install`
2. Start server: `npm start`
3. Open `http://localhost:3000`

## API Endpoints
- `POST /api/analyze` - Analyze review sentiment
- `GET /api/health` - Health check

## Development Notes
- The sentiment module uses lexicon-based scoring
- Multiple response templates for each sentiment type
- Modern, colorful UI with gradient backgrounds
