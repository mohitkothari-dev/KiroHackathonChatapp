import handler from '../../pages/api/chat';
import { createMocks } from 'node-mocks-http';

// Mock the gemini client
jest.mock('../../lib/gemini', () => ({
  generateResponse: jest.fn()
}));

import geminiClient from '../../lib/gemini';

// Mock setTimeout to speed up tests
jest.useFakeTimers();

describe('/api/chat', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.clearAllTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
  });

  describe('HTTP method validation', () => {
    test('should reject GET requests', async () => {
      const { req, res } = createMocks({
        method: 'GET',
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(405);
      expect(JSON.parse(res._getData())).toEqual({
        error: 'Method not allowed',
        message: 'Only POST requests are supported'
      });
    });

    test('should reject PUT requests', async () => {
      const { req, res } = createMocks({
        method: 'PUT',
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(405);
    });
  });

  describe('request validation', () => {
    test('should reject requests without message', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: {}
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(400);
      const response = JSON.parse(res._getData());
      expect(response.error).toBe('Invalid request');
      expect(response.details).toContain('Message is required and must be a string');
    });

    test('should reject empty messages', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: { message: '   ' }
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(400);
      const response = JSON.parse(res._getData());
      expect(response.details).toContain('Message cannot be empty');
    });

    test('should reject messages that are too long', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: { message: 'a'.repeat(4001) }
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(400);
      const response = JSON.parse(res._getData());
      expect(response.details).toContain('Message is too long (maximum 4000 characters)');
    });

    test('should reject invalid conversation history format', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: { 
          message: 'Hello',
          conversationHistory: 'invalid'
        }
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(400);
      const response = JSON.parse(res._getData());
      expect(response.details).toContain('Conversation history must be an array');
    });
  });

  describe('successful requests', () => {
    test('should process valid message successfully', async () => {
      const mockResponse = {
        text: 'Hello! How can I help you?',
        conversationId: 'test-123',
        timestamp: '2024-01-01T00:00:00.000Z',
        success: true
      };

      geminiClient.generateResponse.mockResolvedValue(mockResponse);

      const { req, res } = createMocks({
        method: 'POST',
        body: {
          message: 'Hello',
          conversationId: 'test-123'
        }
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const response = JSON.parse(res._getData());
      
      expect(response).toEqual({
        success: true,
        response: 'Hello! How can I help you?',
        conversationId: 'test-123',
        timestamp: '2024-01-01T00:00:00.000Z',
        metadata: {
          messageLength: 5,
          contextLength: 0
        }
      });
    });

    test('should handle conversation history', async () => {
      const mockResponse = {
        text: 'Based on our conversation, here is my response.',
        conversationId: 'test-123',
        timestamp: '2024-01-01T00:00:00.000Z',
        success: true
      };

      geminiClient.generateResponse.mockResolvedValue(mockResponse);

      const conversationHistory = [
        { sender: 'user', text: 'What is AI?' },
        { sender: 'ai', text: 'AI stands for Artificial Intelligence.' }
      ];

      const { req, res } = createMocks({
        method: 'POST',
        body: {
          message: 'Tell me more',
          conversationHistory,
          conversationId: 'test-123'
        }
      });

      await handler(req, res);

      expect(geminiClient.generateResponse).toHaveBeenCalledWith(
        'Tell me more',
        'test-123',
        conversationHistory
      );

      expect(res._getStatusCode()).toBe(200);
      const response = JSON.parse(res._getData());
      expect(response.metadata.contextLength).toBe(2);
    });

    test('should sanitize user input', async () => {
      const mockResponse = {
        text: 'Response',
        conversationId: 'default',
        timestamp: '2024-01-01T00:00:00.000Z',
        success: true
      };

      geminiClient.generateResponse.mockResolvedValue(mockResponse);

      const { req, res } = createMocks({
        method: 'POST',
        body: {
          message: '  Hello    world  '
        }
      });

      await handler(req, res);

      expect(geminiClient.generateResponse).toHaveBeenCalledWith(
        'Hello world',
        'default',
        []
      );
    });

    test('should use default conversation ID when not provided', async () => {
      const mockResponse = {
        text: 'Response',
        conversationId: 'default',
        timestamp: '2024-01-01T00:00:00.000Z',
        success: true
      };

      geminiClient.generateResponse.mockResolvedValue(mockResponse);

      const { req, res } = createMocks({
        method: 'POST',
        body: { message: 'Hello' }
      });

      await handler(req, res);

      expect(geminiClient.generateResponse).toHaveBeenCalledWith(
        'Hello',
        'default',
        []
      );
    });
  });

  describe('error handling', () => {
    test('should handle authentication errors', async () => {
      geminiClient.generateResponse.mockRejectedValue(
        new Error('Invalid or missing Gemini API key')
      );

      const { req, res } = createMocks({
        method: 'POST',
        body: { message: 'Hello' }
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(401);
      const response = JSON.parse(res._getData());
      expect(response).toEqual({
        success: false,
        error: 'authentication_error',
        message: 'Invalid or missing Gemini API key',
        timestamp: expect.any(String),
        conversationId: 'default'
      });
    });

    test('should handle safety filter errors', async () => {
      geminiClient.generateResponse.mockRejectedValue(
        new Error('Message blocked by safety filters. Please rephrase your message.')
      );

      const { req, res } = createMocks({
        method: 'POST',
        body: { message: 'Hello' }
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(400);
      const response = JSON.parse(res._getData());
      expect(response.error).toBe('content_filter_error');
    });
  });

  describe('retry logic integration', () => {
    test('should not retry on authentication errors', async () => {
      geminiClient.generateResponse.mockRejectedValue(
        new Error('Invalid or missing Gemini API key')
      );

      const { req, res } = createMocks({
        method: 'POST',
        body: { message: 'Hello' }
      });

      await handler(req, res);

      expect(geminiClient.generateResponse).toHaveBeenCalledTimes(1);
      expect(res._getStatusCode()).toBe(401);
    });

    test('should not retry on safety filter errors', async () => {
      geminiClient.generateResponse.mockRejectedValue(
        new Error('Message blocked by safety filters. Please rephrase your message.')
      );

      const { req, res } = createMocks({
        method: 'POST',
        body: { message: 'Hello' }
      });

      await handler(req, res);

      expect(geminiClient.generateResponse).toHaveBeenCalledTimes(1);
      expect(res._getStatusCode()).toBe(400);
    });
  });
});