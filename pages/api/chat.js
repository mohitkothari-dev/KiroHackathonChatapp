import geminiClient from '../../lib/gemini';

/**
 * Chat API Route
 * Handles conversation requests with Gemini AI
 */

// Retry configuration
const RETRY_CONFIG = {
  maxRetries: 3,
  baseDelay: 1000, // 1 second
  maxDelay: 10000, // 10 seconds
};

/**
 * Exponential backoff delay calculation
 * @param {number} attempt - Current attempt number (0-based)
 * @returns {number} Delay in milliseconds
 */
function calculateDelay(attempt) {
  const delay = RETRY_CONFIG.baseDelay * Math.pow(2, attempt);
  return Math.min(delay, RETRY_CONFIG.maxDelay);
}

/**
 * Sleep utility for retry delays
 * @param {number} ms - Milliseconds to sleep
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Retry wrapper for API calls with exponential backoff
 * @param {Function} fn - Function to retry
 * @param {number} maxRetries - Maximum number of retries
 * @returns {Promise} Result of the function call
 */
async function withRetry(fn, maxRetries = RETRY_CONFIG.maxRetries) {
  let lastError;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      
      // Don't retry on certain errors
      if (error.message?.includes('Invalid or missing') || 
          error.message?.includes('safety filters') ||
          attempt === maxRetries) {
        throw error;
      }
      
      // Calculate delay for next attempt
      const delay = calculateDelay(attempt);
      console.log(`Attempt ${attempt + 1} failed, retrying in ${delay}ms:`, error.message);
      
      await sleep(delay);
    }
  }
  
  throw lastError;
}

/**
 * Validate request body
 * @param {Object} body - Request body
 * @returns {Object} Validation result
 */
function validateRequest(body) {
  const errors = [];
  
  if (!body.message || typeof body.message !== 'string') {
    errors.push('Message is required and must be a string');
  }
  
  if (body.message && body.message.trim().length === 0) {
    errors.push('Message cannot be empty');
  }
  
  if (body.message && body.message.length > 4000) {
    errors.push('Message is too long (maximum 4000 characters)');
  }
  
  if (body.conversationHistory && !Array.isArray(body.conversationHistory)) {
    errors.push('Conversation history must be an array');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Sanitize user input
 * @param {string} message - User message
 * @returns {string} Sanitized message
 */
function sanitizeMessage(message) {
  return message
    .trim()
    .replace(/\s+/g, ' ') // Replace multiple spaces with single space
    .substring(0, 4000); // Ensure length limit
}

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({
      error: 'Method not allowed',
      message: 'Only POST requests are supported'
    });
  }

  try {
    // Validate request body
    const validation = validateRequest(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'Request validation failed',
        details: validation.errors
      });
    }

    const { 
      message, 
      conversationHistory = [], 
      conversationId = 'default',
      context 
    } = req.body;

    // Sanitize input
    const sanitizedMessage = sanitizeMessage(message);

    // Generate response with retry logic
    const response = await withRetry(async () => {
      return await geminiClient.generateResponse(
        sanitizedMessage,
        conversationId,
        conversationHistory
      );
    });

    // Return successful response
    res.status(200).json({
      success: true,
      response: response.text,
      conversationId: response.conversationId,
      timestamp: response.timestamp,
      metadata: {
        messageLength: sanitizedMessage.length,
        contextLength: conversationHistory.length
      }
    });

  } catch (error) {
    console.error('Chat API error:', error);

    // Determine error type and status code
    let statusCode = 500;
    let errorType = 'internal_error';
    
    if (error.message?.includes('API key')) {
      statusCode = 401;
      errorType = 'authentication_error';
    } else if (error.message?.includes('quota') || error.message?.includes('rate limit')) {
      statusCode = 429;
      errorType = 'rate_limit_error';
    } else if (error.message?.includes('safety filters')) {
      statusCode = 400;
      errorType = 'content_filter_error';
    }

    // Return error response
    res.status(statusCode).json({
      success: false,
      error: errorType,
      message: error.message || 'An unexpected error occurred',
      timestamp: new Date().toISOString(),
      conversationId: req.body.conversationId || 'default'
    });
  }
}

// Export configuration for Next.js
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '1mb',
    },
  },
};