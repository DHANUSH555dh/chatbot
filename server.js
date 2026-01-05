/**
 * Customer Review Sentiment Analysis Server
 * 
 * This is the main server file that handles:
 * - Serving the frontend HTML/CSS/JS files
 * - Processing review submissions via REST API
 * - Returning sentiment analysis results
 */

const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const sentiment = require('./sentiment');

// Create the Express app
const app = express();

// Server port - use environment variable or default to 3000
const PORT = process.env.PORT || 3000;

// ===== Middleware Setup =====

// Parse incoming JSON requests (for API calls)
app.use(bodyParser.json());

// Serve static files from the 'public' folder (HTML, CSS, JS)
app.use(express.static(path.join(__dirname, 'public')));

// ===== API Routes =====

/**
 * POST /api/analyze
 * 
 * Analyzes a customer review and returns:
 * - The original review text
 * - The detected sentiment (positive, negative, neutral)
 * - An auto-generated reply message
 */
app.post('/api/analyze', (req, res) => {
  // Get the review text from the request body
  const { review } = req.body;
  
  // Validate that we received a proper review
  if (!review || typeof review !== 'string') {
    return res.status(400).json({ 
      error: 'Please provide a valid review text.' 
    });
  }
  
  // Make sure the review isn't empty after trimming whitespace
  const trimmedReview = review.trim();
  if (trimmedReview.length === 0) {
    return res.status(400).json({ 
      error: 'The review cannot be empty.' 
    });
  }
  
  // Analyze the sentiment and generate a reply
  const { sentimentLabel, reply } = sentiment.analyzeAndRespond(trimmedReview);
  
  // Send back the results
  res.json({ 
    review: trimmedReview, 
    sentiment: sentimentLabel, 
    reply: reply 
  });
});

// ===== Health Check Endpoint =====

/**
 * GET /api/health
 * 
 * Simple endpoint to check if the server is running
 */
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    message: 'Sentiment Analysis Server is running!' 
  });
});

// ===== Start the Server =====

app.listen(PORT, () => {
  console.log('');
  console.log('🚀 Sentiment Analysis Server Started!');
  console.log(`📍 Local: http://localhost:${PORT}`);
  console.log('');
  console.log('Ready to analyze customer reviews...');
  console.log('Press Ctrl+C to stop the server');
  console.log('');
});
