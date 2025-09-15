import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * Gemini AI Integration
 * Handles conversation with Google's Gemini AI model
 */

class GeminiClient {
  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    this.model = null;
    this.conversationHistory = new Map();
    
    if (!this.apiKey) {
      console.warn('Gemini API key not found. Set NEXT_PUBLIC_GEMINI_API_KEY environment variable.');
    }
  }

  /**
   * Initialize the Gemini client
   */
  async initialize() {
    if (!this.apiKey) {
      throw new Error('Gemini API key is required');
    }

    try {
      const genAI = new GoogleGenerativeAI(this.apiKey);
      this.model = genAI.getGenerativeModel({ 
        model: 'gemini-2.0-flash-exp',
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 2048,
        },
      });
      
      return true;
    } catch (error) {
      console.error('Failed to initialize Gemini client:', error);
      throw error;
    }
  }

  /**
   * Generate a response from Gemini AI
   * @param {string} message - User message
   * @param {string} conversationId - Unique conversation identifier
   * @param {Array} context - Previous conversation context
   * @returns {Promise<Object>} Response object with text and metadata
   */
  async generateResponse(message, conversationId = 'default', context = []) {
    if (!this.model) {
      await this.initialize();
    }

    try {
      // Build conversation context
      const conversationContext = this.buildConversationContext(context);
      
      // Create the prompt with context
      const prompt = this.buildPrompt(message, conversationContext);
      
      // Generate response
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      // Update conversation history
      this.updateConversationHistory(conversationId, message, text);

      return {
        text: text.trim(),
        conversationId,
        timestamp: new Date().toISOString(),
        success: true
      };
    } catch (error) {
      console.error('Error generating Gemini response:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Build conversation context from message history
   * @param {Array} context - Array of previous messages
   * @returns {string} Formatted context string
   */
  buildConversationContext(context) {
    if (!context || context.length === 0) {
      return '';
    }

    // Keep only the last 10 messages to manage token limits
    const recentContext = context.slice(-10);
    
    return recentContext
      .map(msg => `${msg.sender === 'user' ? 'Human' : 'Assistant'}: ${msg.text}`)
      .join('\n');
  }

  /**
   * Build the complete prompt with system instructions and context
   * @param {string} message - Current user message
   * @param {string} context - Previous conversation context
   * @returns {string} Complete prompt
   */
  buildPrompt(message, context) {
    const systemPrompt = `You are a friendly and helpful AI assistant in a 3D virtual environment. 
You should be conversational, engaging, and provide helpful responses. 
Keep your responses concise but informative, suitable for both text and voice output.
Maintain a warm and approachable personality.`;

    let prompt = systemPrompt;
    
    if (context) {
      prompt += `\n\nPrevious conversation:\n${context}`;
    }
    
    prompt += `\n\nHuman: ${message}\nAssistant:`;
    
    return prompt;
  }

  /**
   * Update conversation history for a specific conversation
   * @param {string} conversationId - Conversation identifier
   * @param {string} userMessage - User's message
   * @param {string} aiResponse - AI's response
   */
  updateConversationHistory(conversationId, userMessage, aiResponse) {
    if (!this.conversationHistory.has(conversationId)) {
      this.conversationHistory.set(conversationId, []);
    }

    const history = this.conversationHistory.get(conversationId);
    
    // Add user message
    history.push({
      sender: 'user',
      text: userMessage,
      timestamp: new Date().toISOString()
    });
    
    // Add AI response
    history.push({
      sender: 'ai',
      text: aiResponse,
      timestamp: new Date().toISOString()
    });

    // Keep only the last 20 messages to manage memory
    if (history.length > 20) {
      history.splice(0, history.length - 20);
    }
  }

  /**
   * Get conversation history for a specific conversation
   * @param {string} conversationId - Conversation identifier
   * @returns {Array} Array of messages
   */
  getConversationHistory(conversationId) {
    return this.conversationHistory.get(conversationId) || [];
  }

  /**
   * Clear conversation history for a specific conversation
   * @param {string} conversationId - Conversation identifier
   */
  clearConversationHistory(conversationId) {
    this.conversationHistory.delete(conversationId);
  }

  /**
   * Handle and format errors from Gemini API
   * @param {Error} error - Original error
   * @returns {Error} Formatted error
   */
  handleError(error) {
    if (error.message?.includes('API_KEY')) {
      return new Error('Invalid or missing Gemini API key');
    }
    
    if (error.message?.includes('QUOTA_EXCEEDED')) {
      return new Error('Gemini API quota exceeded. Please try again later.');
    }
    
    if (error.message?.includes('RATE_LIMIT')) {
      return new Error('Rate limit exceeded. Please wait a moment before trying again.');
    }
    
    if (error.message?.includes('SAFETY')) {
      return new Error('Message blocked by safety filters. Please rephrase your message.');
    }

    // Generic error
    return new Error(`Gemini API error: ${error.message || 'Unknown error occurred'}`);
  }

  /**
   * Validate API key format
   * @param {string} apiKey - API key to validate
   * @returns {boolean} True if valid format
   */
  static validateApiKey(apiKey) {
    return typeof apiKey === 'string' && apiKey.length > 0;
  }
}

// Create singleton instance
const geminiClient = new GeminiClient();

export default geminiClient;

// Named exports for testing
export { GeminiClient };