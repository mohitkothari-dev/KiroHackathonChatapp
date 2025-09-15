import { GeminiClient } from '../lib/gemini';

// Mock the Google Generative AI
jest.mock('@google/generative-ai', () => ({
  GoogleGenerativeAI: jest.fn().mockImplementation(() => ({
    getGenerativeModel: jest.fn().mockReturnValue({
      generateContent: jest.fn()
    })
  }))
}));

describe('GeminiClient', () => {
  let geminiClient;
  let mockModel;

  beforeEach(() => {
    // Reset environment variables
    process.env.NEXT_PUBLIC_GEMINI_API_KEY = 'test-api-key';
    
    // Create new client instance
    geminiClient = new GeminiClient();
    
    // Mock the model
    mockModel = {
      generateContent: jest.fn()
    };
    
    // Clear conversation history
    geminiClient.conversationHistory.clear();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('initialization', () => {
    test('should initialize successfully with valid API key', async () => {
      const { GoogleGenerativeAI } = require('@google/generative-ai');
      GoogleGenerativeAI.mockImplementation(() => ({
        getGenerativeModel: jest.fn().mockReturnValue(mockModel)
      }));

      const result = await geminiClient.initialize();
      expect(result).toBe(true);
      expect(geminiClient.model).toBe(mockModel);
    });

    test('should throw error when API key is missing', async () => {
      delete process.env.NEXT_PUBLIC_GEMINI_API_KEY;
      geminiClient = new GeminiClient();

      await expect(geminiClient.initialize()).rejects.toThrow('Gemini API key is required');
    });

    test('should handle initialization errors', async () => {
      const { GoogleGenerativeAI } = require('@google/generative-ai');
      GoogleGenerativeAI.mockImplementation(() => {
        throw new Error('Network error');
      });

      await expect(geminiClient.initialize()).rejects.toThrow('Network error');
    });
  });

  describe('generateResponse', () => {
    beforeEach(async () => {
      const { GoogleGenerativeAI } = require('@google/generative-ai');
      GoogleGenerativeAI.mockImplementation(() => ({
        getGenerativeModel: jest.fn().mockReturnValue(mockModel)
      }));
      
      await geminiClient.initialize();
    });

    test('should generate response successfully', async () => {
      const mockResponse = {
        response: {
          text: () => 'Hello! How can I help you today?'
        }
      };
      
      mockModel.generateContent.mockResolvedValue(mockResponse);

      const result = await geminiClient.generateResponse('Hello', 'test-conversation');

      expect(result).toEqual({
        text: 'Hello! How can I help you today?',
        conversationId: 'test-conversation',
        timestamp: expect.any(String),
        success: true
      });
    });

    test('should handle conversation context', async () => {
      const mockResponse = {
        response: {
          text: () => 'Based on our previous conversation, here is my response.'
        }
      };
      
      mockModel.generateContent.mockResolvedValue(mockResponse);

      const context = [
        { sender: 'user', text: 'What is AI?' },
        { sender: 'ai', text: 'AI stands for Artificial Intelligence.' }
      ];

      await geminiClient.generateResponse('Tell me more', 'test-conversation', context);

      // Verify that generateContent was called with a prompt containing context
      const calledPrompt = mockModel.generateContent.mock.calls[0][0];
      expect(calledPrompt).toContain('Human: What is AI?');
      expect(calledPrompt).toContain('Assistant: AI stands for Artificial Intelligence.');
    });

    test('should update conversation history', async () => {
      const mockResponse = {
        response: {
          text: () => 'Test response'
        }
      };
      
      mockModel.generateContent.mockResolvedValue(mockResponse);

      await geminiClient.generateResponse('Test message', 'test-conversation');

      const history = geminiClient.getConversationHistory('test-conversation');
      expect(history).toHaveLength(2);
      expect(history[0]).toEqual({
        sender: 'user',
        text: 'Test message',
        timestamp: expect.any(String)
      });
      expect(history[1]).toEqual({
        sender: 'ai',
        text: 'Test response',
        timestamp: expect.any(String)
      });
    });

    test('should handle API errors', async () => {
      mockModel.generateContent.mockRejectedValue(new Error('API_KEY_INVALID'));

      await expect(
        geminiClient.generateResponse('Hello', 'test-conversation')
      ).rejects.toThrow('Invalid or missing Gemini API key');
    });
  });

  describe('conversation context management', () => {
    test('should build conversation context correctly', () => {
      const context = [
        { sender: 'user', text: 'Hello' },
        { sender: 'ai', text: 'Hi there!' },
        { sender: 'user', text: 'How are you?' }
      ];

      const result = geminiClient.buildConversationContext(context);
      
      expect(result).toBe(
        'Human: Hello\nAssistant: Hi there!\nHuman: How are you?'
      );
    });

    test('should limit context to last 10 messages', () => {
      const context = Array.from({ length: 15 }, (_, i) => ({
        sender: i % 2 === 0 ? 'user' : 'ai',
        text: `Message ${i + 1}`
      }));

      const result = geminiClient.buildConversationContext(context);
      const lines = result.split('\n');
      
      expect(lines).toHaveLength(10);
      expect(lines[0]).toContain('Message 6');
      expect(lines[9]).toContain('Message 15');
    });

    test('should handle empty context', () => {
      const result = geminiClient.buildConversationContext([]);
      expect(result).toBe('');
    });
  });

  describe('conversation history management', () => {
    test('should store and retrieve conversation history', () => {
      geminiClient.updateConversationHistory('test-id', 'Hello', 'Hi there!');
      
      const history = geminiClient.getConversationHistory('test-id');
      expect(history).toHaveLength(2);
      expect(history[0].text).toBe('Hello');
      expect(history[1].text).toBe('Hi there!');
    });

    test('should limit history to 20 messages', () => {
      // Add 25 message pairs (50 total messages)
      for (let i = 0; i < 25; i++) {
        geminiClient.updateConversationHistory('test-id', `User ${i}`, `AI ${i}`);
      }
      
      const history = geminiClient.getConversationHistory('test-id');
      expect(history).toHaveLength(20);
      
      // Should keep the most recent messages
      expect(history[0].text).toBe('User 15');
      expect(history[19].text).toBe('AI 24');
    });

    test('should clear conversation history', () => {
      geminiClient.updateConversationHistory('test-id', 'Hello', 'Hi there!');
      geminiClient.clearConversationHistory('test-id');
      
      const history = geminiClient.getConversationHistory('test-id');
      expect(history).toHaveLength(0);
    });
  });

  describe('error handling', () => {
    test('should handle quota exceeded error', () => {
      const error = new Error('QUOTA_EXCEEDED');
      const result = geminiClient.handleError(error);
      
      expect(result.message).toBe('Gemini API quota exceeded. Please try again later.');
    });

    test('should handle rate limit error', () => {
      const error = new Error('RATE_LIMIT exceeded');
      const result = geminiClient.handleError(error);
      
      expect(result.message).toBe('Rate limit exceeded. Please wait a moment before trying again.');
    });

    test('should handle safety filter error', () => {
      const error = new Error('SAFETY violation detected');
      const result = geminiClient.handleError(error);
      
      expect(result.message).toBe('Message blocked by safety filters. Please rephrase your message.');
    });

    test('should handle generic errors', () => {
      const error = new Error('Unknown error');
      const result = geminiClient.handleError(error);
      
      expect(result.message).toBe('Gemini API error: Unknown error');
    });
  });

  describe('prompt building', () => {
    test('should build prompt with system instructions', () => {
      const prompt = geminiClient.buildPrompt('Hello', '');
      
      expect(prompt).toContain('You are a friendly and helpful AI assistant');
      expect(prompt).toContain('Human: Hello');
      expect(prompt).toContain('Assistant:');
    });

    test('should include context in prompt', () => {
      const context = 'Human: What is AI?\nAssistant: AI stands for Artificial Intelligence.';
      const prompt = geminiClient.buildPrompt('Tell me more', context);
      
      expect(prompt).toContain('Previous conversation:');
      expect(prompt).toContain(context);
      expect(prompt).toContain('Human: Tell me more');
    });
  });

  describe('API key validation', () => {
    test('should validate correct API key format', () => {
      expect(GeminiClient.validateApiKey('valid-api-key')).toBe(true);
    });

    test('should reject invalid API key formats', () => {
      expect(GeminiClient.validateApiKey('')).toBe(false);
      expect(GeminiClient.validateApiKey(null)).toBe(false);
      expect(GeminiClient.validateApiKey(undefined)).toBe(false);
      expect(GeminiClient.validateApiKey(123)).toBe(false);
    });
  });
});