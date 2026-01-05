/**
 * Sentiment Analysis Module
 * 
 * This module analyzes customer reviews to determine their sentiment
 * (positive, negative, or neutral) and generates appropriate responses.
 * 
 * It uses a lexicon-based approach with predefined word lists.
 */

// ===== Word Lists for Sentiment Detection =====

// Words that typically indicate a happy or satisfied customer
const positiveWords = [
  'good', 'great', 'excellent', 'amazing', 'love', 'wonderful', 
  'best', 'awesome', 'fantastic', 'happy', 'satisfied', 'enjoyed',
  'perfect', 'brilliant', 'outstanding', 'superb', 'delighted',
  'pleased', 'recommend', 'friendly', 'helpful', 'quick', 'fast',
  'professional', 'clean', 'beautiful', 'impressive', 'thank', 'thanks'
];

// Words that typically indicate an unhappy or dissatisfied customer
const negativeWords = [
  'bad', 'terrible', 'awful', 'worst', 'hate', 'poor', 
  'disappointed', 'unhappy', 'horrible', 'sad', 'angry', 'problem',
  'slow', 'rude', 'broken', 'dirty', 'expensive', 'waste',
  'frustrating', 'annoying', 'never', 'wrong', 'mess', 'fail',
  'useless', 'refund', 'complaint', 'waiting', 'delayed', 'damaged'
];

// ===== Text Preprocessing Functions =====

/**
 * Clean up the review text for better analysis
 * - Converts to lowercase for consistent matching
 * - Removes punctuation that might interfere with word matching
 * - Removes extra whitespace
 * 
 * @param {string} text - The raw review text from the user
 * @returns {string} - Cleaned text ready for analysis
 */
function preprocessText(text) {
  return text
    .toLowerCase()                    // Make everything lowercase
    .replace(/[^a-z0-9\s]/g, '')      // Remove punctuation marks
    .replace(/\s+/g, ' ')             // Replace multiple spaces with single space
    .trim();                          // Remove leading/trailing whitespace
}

/**
 * Split the text into individual words for analysis
 * 
 * @param {string} text - The preprocessed text
 * @returns {string[]} - Array of individual words
 */
function splitIntoWords(text) {
  return text.split(' ').filter(word => word.length > 0);
}

// ===== Sentiment Analysis Functions =====

/**
 * Calculate the overall sentiment score based on word matching
 * Each positive word adds +1, each negative word subtracts -1
 * 
 * @param {string[]} words - Array of words from the review
 * @returns {number} - The sentiment score (positive, negative, or zero)
 */
function calculateSentimentScore(words) {
  let score = 0;
  
  words.forEach(word => {
    if (positiveWords.includes(word)) {
      score += 1;  // Positive word found, increase score
    }
    if (negativeWords.includes(word)) {
      score -= 1;  // Negative word found, decrease score
    }
  });
  
  return score;
}

/**
 * Convert the numeric score into a human-readable sentiment label
 * 
 * @param {number} score - The calculated sentiment score
 * @returns {string} - 'positive', 'negative', or 'neutral'
 */
function determineSentimentLabel(score) {
  if (score > 0) {
    return 'positive';
  } else if (score < 0) {
    return 'negative';
  } else {
    return 'neutral';
  }
}

// ===== Response Generation =====

/**
 * Generate an appropriate reply based on the detected sentiment
 * These responses are designed to feel personal and caring
 * 
 * @param {string} sentimentLabel - The detected sentiment category
 * @returns {string} - A friendly, appropriate response message
 */
function generateReply(sentimentLabel) {
  const responses = {
    positive: [
      "Thank you so much for your wonderful feedback! 🎉 Your kind words mean the world to us, and we're thrilled that you had a great experience. We look forward to serving you again soon!",
      "We're absolutely delighted to hear this! 😊 Thank you for taking the time to share your positive experience. Our team works hard to make every customer happy, and your feedback makes it all worthwhile!",
      "Wow, thank you for the amazing review! 🌟 It's customers like you that inspire us to keep doing what we love. We can't wait to welcome you back!"
    ],
    negative: [
      "We're truly sorry to hear about your experience, and we appreciate you bringing this to our attention. 💙 Your feedback is invaluable in helping us improve. Please reach out to our support team so we can make things right.",
      "Thank you for your honest feedback. We sincerely apologize that we didn't meet your expectations. 🙏 We take all concerns seriously and are committed to doing better. We'd love the chance to regain your trust.",
      "We're sorry your experience wasn't what you hoped for. Your satisfaction matters deeply to us, and we want to make this right. Please contact us directly so we can address your concerns personally."
    ],
    neutral: [
      "Thank you for taking the time to share your thoughts with us! 📝 We appreciate all feedback as it helps us understand what we're doing well and where we can improve. We hope to exceed your expectations next time!",
      "We appreciate your review and the time you took to write it! 🤝 Your input is valuable to us as we continuously strive to enhance our service. We'd love to hear more about how we can serve you better.",
      "Thank you for your feedback! We value every review as an opportunity to learn and grow. If there's anything specific we can do to improve your experience, please let us know!"
    ]
  };
  
  // Pick a random response from the appropriate category
  const options = responses[sentimentLabel] || responses.neutral;
  const randomIndex = Math.floor(Math.random() * options.length);
  
  return options[randomIndex];
}

// ===== Main Analysis Function =====

/**
 * Main function that analyzes a review and generates a response
 * This is the primary function called by the API endpoint
 * 
 * @param {string} review - The customer's review text
 * @returns {Object} - Contains sentimentLabel and reply
 */
function analyzeAndRespond(review) {
  // Step 1: Clean up the text
  const cleanedText = preprocessText(review);
  
  // Step 2: Break it into individual words
  const words = splitIntoWords(cleanedText);
  
  // Step 3: Calculate the sentiment score
  const score = calculateSentimentScore(words);
  
  // Step 4: Determine the sentiment category
  const sentimentLabel = determineSentimentLabel(score);
  
  // Step 5: Generate an appropriate response
  const reply = generateReply(sentimentLabel);
  
  return { 
    sentimentLabel, 
    reply 
  };
}

// Export the main function for use by the server
module.exports = { analyzeAndRespond };
