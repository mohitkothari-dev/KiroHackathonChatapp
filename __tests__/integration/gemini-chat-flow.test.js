import { GeminiClient } from '../../lib/gemini';
import handler from '../../pages/api/chat';
import { createMocks } from 'node-mocks-http';
import geminiClient from '../../lib/gemini';

// Mock the gemini client for API tests
jest.mock('../../lib/gemini', () => ({
  generateResponse: jest.fn()
}));

// Mock the Google Generative AI for direct client tests
jest.mock('@google/generative-ai', () => ({
  GoogleGenerativeAI: jest.fn().mockImplementation(() => ({
    getGenerativeModel: jest.fn().mockReturnValue({
      generateContent: jest.fn()
    })
  }))
}));

describe('Gemini Chat Integration Flow', () => {
  let mockModel;

  beforeEach(() => {
    process.env.NEXT_PUBLIC_GEMINI_API_KEY = 'test-api-key';
    
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    mockModel = {
      generateContent: jest.fn()
    };
    
    GoogleGenerativeAI.mockImplementation(() => ({
      getGenerativeModel: jest.fn().mockReturnValue(mockModel)
    }));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('should handle complete conversation flow', async () => {
    // Mock the gemini client responses
    geminiClient.generateResponse
      .mockResolvedValueOnce({
        text: 'Hello! I am an AI assistant. How can I help you today?',
        conversationId: 'integration-test',
        timestamp: '2024-01-01T00:00:00.000Z',
        success: true
      })
      .mockResolvedValueOnce({
        text: 'AI stands for Artificial Intelligence. It refers to computer systems that can perform tasks that typically require human intelligence.',
        conversationId: 'integration-test',
        timestamp: '2024-01-01T00:00:01.000Z',
        success: true
      })
      .mockResolvedValueOnce({
        text: 'Based on our conversation about AI, some common applications include natural language processing, computer vision, robotics, and machine learning systems like recommendation engines.',
        conversationId: 'integration-test',
        timestamp: '2024-01-01T00:00:02.000Z',
        success: true
      });

    // First message: Initial greeting
    const { req: req1, res: res1 } = createMocks({
      method: 'POST',
      body: {
        message: 'Hello',
        conversationId: 'integration-test'
      }
    });

    await handler(req1, res1);
    
    expect(res1._getStatusCode()).toBe(200);
    const response1 = JSON.parse(res1._getData());
    expect(response1.success).toBe(true);
    expect(response1.response).toContain('AI assistant');

    // Second message: Ask about AI with conversation history
    const conversationHistory = [
      { sender: 'user', text: 'Hello' },
      { sender: 'ai', text: response1.response }
    ];

    const { req: req2, res: res2 } = createMocks({
      method: 'POST',
      body: {
        message: 'What is AI?',
        conversationId: 'integration-test',
        conversationHistory
      }
    });

    await handler(req2, res2);
    
    expect(res2._getStatusCode()).toBe(200);
    const response2 = JSON.parse(res2._getData());
    expect(response2.success).toBe(true);
    expect(response2.response).toContain('Artificial Intelligence');

    // Third message: Follow-up question with extended history
    const extendedHistory = [
      ...conversationHistory,
      { sender: 'user', text: 'What is AI?' },
      { sender: 'ai', text: response2.response }
    ];

    const { req: req3, res: res3 } = createMocks({
      method: 'POST',
      body: {
        message: 'What are some applications of AI?',
        conversationId: 'integration-test',
        conversationHistory: extendedHistory
      }
    });

    await handler(req3, res3);
    
    expect(res3._getStatusCode()).toBe(200);
    const response3 = JSON.parse(res3._getData());
    expect(response3.success).toBe(true);
    expect(response3.response).toContain('applications');

    // Verify that context was passed correctly in the last call
    const lastCall = geminiClient.generateResponse.mock.calls[2];
    expect(lastCall[0]).toBe('What are some applications of AI?'); // message
    expect(lastCall[1]).toBe('integration-test'); // conversationId
    expect(lastCall[2]).toEqual(extendedHistory); // conversation history
  });

  test('should handle conversation context management through API', async () => {
    // Mock responses that show context is being used
    geminiClient.generateResponse
      .mockResolvedValueOnce({
        text: 'Hello! How can I help you?',
        conversationId: 'context-test',
        timestamp: '2024-01-01T00:00:00.000Z',
        success: true
      })
      .mockResolvedValueOnce({
        text: 'Based on our greeting, I can help you with various questions.',
        conversationId: 'context-test',
        timestamp: '2024-01-01T00:00:01.000Z',
        success: true
      });

    // First message
    const { req: req1, res: res1 } = createMocks({
      method: 'POST',
      body: {
        message: 'Hello',
        conversationId: 'context-test'
      }
    });

    await handler(req1, res1);
    const response1 = JSON.parse(res1._getData());

    // Second message with context
    const { req: req2, res: res2 } = createMocks({
      method: 'POST',
      body: {
        message: 'What can you help me with?',
        conversationId: 'context-test',
        conversationHistory: [
          { sender: 'user', text: 'Hello' },
          { sender: 'ai', text: response1.response }
        ]
      }
    });

    await handler(req2, res2);
    
    // Verify the second call received the conversation history
    expect(geminiClient.generateResponse).toHaveBeenCalledTimes(2);
    const secondCall = geminiClient.generateResponse.mock.calls[1];
    expect(secondCall[2]).toEqual([
      { sender: 'user', text: 'Hello' },
      { sender: 'ai', text: 'Hello! How can I help you?' }
    ]);
  });

  test('should handle error recovery in conversation flow', async () => {
    // First successful message
    geminiClient.generateResponse.mockResolvedValueOnce({
      text: 'Hello! How can I help?',
      conversationId: 'error-test',
      timestamp: '2024-01-01T00:00:00.000Z',
      success: true
    });

    const { req: req1, res: res1 } = createMocks({
      method: 'POST',
      body: {
        message: 'Hello',
        conversationId: 'error-test'
      }
    });

    await handler(req1, res1);
    expect(res1._getStatusCode()).toBe(200);

    // Second message fails with API error
    geminiClient.generateResponse.mockRejectedValueOnce(
      new Error('Invalid or missing Gemini API key')
    );

    const { req: req2, res: res2 } = createMocks({
      method: 'POST',
      body: {
        message: 'What is AI?',
        conversationId: 'error-test',
        conversationHistory: [
          { sender: 'user', text: 'Hello' },
          { sender: 'ai', text: 'Hello! How can I help?' }
        ]
      }
    });

    await handler(req2, res2);
    expect(res2._getStatusCode()).toBe(401);
    
    const errorResponse = JSON.parse(res2._getData());
    expect(errorResponse.success).toBe(false);
    expect(errorResponse.error).toBe('authentication_error');

    // Third message succeeds after error
    geminiClient.generateResponse.mockResolvedValueOnce({
      text: 'AI stands for Artificial Intelligence.',
      conversationId: 'error-test',
      timestamp: '2024-01-01T00:00:02.000Z',
      success: true
    });

    const { req: req3, res: res3 } = createMocks({
      method: 'POST',
      body: {
        message: 'What is AI?',
        conversationId: 'error-test',
        conversationHistory: [
          { sender: 'user', text: 'Hello' },
          { sender: 'ai', text: 'Hello! How can I help?' }
        ]
      }
    });

    await handler(req3, res3);
    expect(res3._getStatusCode()).toBe(200);
    
    const successResponse = JSON.parse(res3._getData());
    expect(successResponse.success).toBe(true);
    expect(successResponse.response).toContain('Artificial Intelligence');
  });
});