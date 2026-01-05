/**
 * Customer Review Sentiment Analyzer
 * Handles form submission and displays analysis results
 */

// Connect Socket.IO (served by Flask-SocketIO at /socket.io/socket.io.js)
const socket = io();

// Wait for the form to be submitted
const reviewForm = document.getElementById('review-form');

reviewForm.addEventListener('submit', async function(event) {
  // Prevent the page from refreshing
  event.preventDefault();
  
  // Get the review text from the textarea
  const reviewInput = document.getElementById('review-input');
  const reviewText = reviewInput.value.trim();
  
  // Don't do anything if the review is empty
  if (!reviewText) {
    return;
  }
  
  // 1) Send REST request to /predict for immediate result
  try {
    // Send the review to our backend for analysis
    const response = await fetch('/predict', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json' 
      },
      body: JSON.stringify({ review: reviewText })
    });
    
    // Parse the response from the server
    const data = await response.json();
    
    // Check if there was an error
    if (data.error) {
      alert('Error: ' + data.error);
    } else {
      displayResults({
        review: data.review,
        sentiment: data.sentiment,
        reply: data.reply || '',
        emotions: data.emotions || [],
        sentiment_confidence: data.sentiment_confidence || 0
      });
    }
  } catch (err) {
    console.error('REST /predict failed', err);
    alert('Failed to reach analysis server.');
  }

  // 2) Emit via WebSocket for real-time handling
  socket.emit('chat_message', { review: reviewText });
});

// Receive analysis_result from server over socket
socket.on('analysis_result', (payload) => {
  // Merge or show socket result
  displayResults({
    review: payload.review,
    sentiment: payload.sentiment,
    reply: '',
    emotions: payload.emotions,
    sentiment_confidence: payload.sentiment_confidence
  });
});

socket.on('server_message', (m) => {
  console.log('Server:', m.msg);
});

socket.on('analysis_error', (err) => {
  console.error('Analysis error:', err);
});

/**
 * Display the analysis results on the page
 * @param {Object} result - The analysis result from the server
 */
function displayResults(result) {
  // Get the display elements
  const reviewDisplay = document.getElementById('display-review');
  const sentimentDisplay = document.getElementById('display-sentiment');
  const replyDisplay = document.getElementById('display-reply');
  const resultContainer = document.getElementById('result');
  
  // Update the content
  reviewDisplay.textContent = result.review || '';
  sentimentDisplay.textContent = (result.sentiment || '').toLowerCase();
  replyDisplay.textContent = result.reply || '';

  // Optionally show detected emotions in reply area
  if (result.emotions && result.emotions.length) {
    replyDisplay.textContent += '\n\nDetected emotion(s): ' + result.emotions.join(', ');
  }

  // Add appropriate color styling based on sentiment
  applySentimentStyling(sentimentDisplay, (result.sentiment || '').toLowerCase());
  
  // Show the results section with a nice animation
  resultContainer.classList.remove('hidden');
  
  // Scroll to the results so the user can see them
  resultContainer.scrollIntoView({ 
    behavior: 'smooth', 
    block: 'nearest' 
  });
}

/**
 * Apply color styling based on the sentiment
 * @param {HTMLElement} element - The element to style
 * @param {string} sentiment - The sentiment type (positive, negative, neutral)
 */
function applySentimentStyling(element, sentiment) {
  // Remove any existing sentiment classes
  element.classList.remove('sentiment-positive', 'sentiment-negative', 'sentiment-neutral');
  
  // Add the appropriate class based on sentiment
  if (sentiment === 'positive') {
    element.classList.add('sentiment-positive');
  } else if (sentiment === 'negative') {
    element.classList.add('sentiment-negative');
  } else {
    element.classList.add('sentiment-neutral');
  }
}
