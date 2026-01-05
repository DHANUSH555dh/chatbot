# Customer Review Sentiment Analysis (Flask + NLTK/VADER)

A full-stack web application for customer review sentiment analysis with ML-based emotion detection, real-time WebSocket chat, and SQLite database storage.

## Features

- **ML-based sentiment analysis** using NLTK's VADER (Valence Aware Dictionary for Sentiment Reasoning)
- **Multi-label emotion detection**: joy, anger, sadness, fear, surprise, neutral
- **Real-time chat** via Socket.IO WebSockets
- **REST API** endpoints (`POST /predict`, `GET /history`)
- **SQLite database** to persist reviews, sentiments, emotions, and confidence scores
- **Modern colorful UI** with gradient backgrounds and responsive design
- **Preprocessing pipeline**: lowercasing, stopword removal, lemmatization

## Quick Start

1. **Install Python dependencies** (Python 3.10+ required):

```bash
pip install -r requirements.txt
```

2. **Create the emotion lexicon** (saves to `models/`):

```bash
python3 train_model.py
```

3. **Start the Flask server** (runs on port 5001):

```bash
python3 app.py
```

4. **Open your browser** at [http://localhost:5001](http://localhost:5001)

## API Endpoints

| Method | Endpoint      | Description                                      |
|--------|---------------|--------------------------------------------------|
| POST   | `/predict`    | Analyze sentiment + emotions, returns JSON       |
| GET    | `/history`    | Fetch last 100 stored reviews with analysis      |
| GET    | `/api/health` | Health check                                     |

### Example Request

```bash
curl -X POST http://localhost:5001/predict \
  -H "Content-Type: application/json" \
  -d '{"review": "I love this product!"}'
```

### Example Response

```json
{
  "review": "I love this product!",
  "sentiment": "positive",
  "sentiment_confidence": 0.6369,
  "emotions": ["joy"],
  "emotion_confidence": 0.25,
  "reply": null
}
```

## Docker

```bash
docker build -t sentiment-app .
docker run -p 5001:5001 sentiment-app
```

## Project Structure

```
├── app.py              # Flask server with REST API + WebSocket
├── sentiment_ml.py     # VADER sentiment + lexicon emotion detection
├── train_model.py      # Creates emotion lexicon in models/
├── models.py           # SQLAlchemy ORM for SQLite database
├── models/             # Saved emotion lexicon (created after training)
├── public/             # Frontend (HTML, CSS, JS)
│   ├── index.html
│   ├── style.css
│   └── script.js
├── requirements.txt    # Python dependencies
├── Dockerfile          # Container build instructions
└── chats.db            # SQLite database (created at runtime)
```

## Technology Stack

- **Backend**: Python 3.10+, Flask, Flask-SocketIO, SQLAlchemy
- **NLP**: NLTK (VADER sentiment, WordNet lemmatizer, stopwords)
- **Database**: SQLite
- **Frontend**: HTML5, CSS3, JavaScript (ES6+), Socket.IO client
- **Containerization**: Docker

---

This project is for demonstration and educational purposes.

Notes:
- This demo uses a small synthetic training set. For production, replace with a larger labeled dataset.
- The project uses scikit-learn logistic regression classifiers for both sentiment and emotion for demonstration and speed.
- NLTK data is downloaded on first run if necessary.

This project is for demonstration and educational purposes.
