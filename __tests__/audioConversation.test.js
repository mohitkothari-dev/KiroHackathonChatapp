/**
 * Audio Conversation Integration Test
 * Tests the full audio conversation flow with avatar animations
 */

import { renderHook, act } from '@testing-library/react';
import { useChatStore } from '../lib/chatStore';
import { getAudioManager } from '../lib/audioManager';

// Mock crypto.randomUUID for Node.js environments
global.crypto = {
  randomUUID: jest.fn(() => 'mock-uuid-' + Math.random().toString(36).substr(2, 9))
};

// Mock fetch for API calls
global.fetch = jest.fn();

// Mock audio elements
global.Audio = jest.fn().mockImplementation(() => ({
  play: jest.fn().mockResolvedValue(undefined),
  pause: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  volume: 1,
  currentTime: 0,
  duration: 0,
  paused: false,
  readyState: 4
}));

// Mock URL.createObjectURL
global.URL.createObjectURL = jest.fn(() => 'blob:mock-audio-url');
global.URL.revokeObjectURL = jest.fn();

describe('Audio Conversation Flow', () => {
  let store;
  let audioManager;

  beforeEach(() => {
    // Reset mocks
    fetch.mockClear();
    
    // Get fresh store instance
    const { result } = renderHook(() => useChatStore());
    store = result.current;
    
    // Get audio manager
    audioManager = getAudioManager();
    
    // Reset store state
    act(() => {
      store.resetStore();
    });
  });

  afterEach(() => {
    // Clean up audio manager
    audioManager.destroy();
  });

  test('should handle complete audio conversation flow', async () => {
    // Mock successful API responses
    fetch
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          response: 'Hello! How can I help you today?',
          conversationId: 'test-conversation-123'
        })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          audioUrl: 'blob:mock-audio-url',
          duration: 3,
          cached: false
        })
      });

    // Initial state should be idle
    expect(store.avatarState.animation).toBe('idle');
    expect(store.avatarState.isSpeaking).toBe(false);
    expect(store.avatarState.isListening).toBe(false);

    // Send a message
    await act(async () => {
      await store.sendMessage('Hello there!');
    });

    // Verify message was added
    expect(store.messages).toHaveLength(2); // User + AI message
    expect(store.messages[0].text).toBe('Hello there!');
    expect(store.messages[0].sender).toBe('user');
    expect(store.messages[1].text).toBe('Hello! How can I help you today?');
    expect(store.messages[1].sender).toBe('ai');

    // Verify API calls were made
    expect(fetch).toHaveBeenCalledTimes(2);
    
    // First call should be to chat API
    expect(fetch).toHaveBeenNthCalledWith(1, '/api/chat', expect.objectContaining({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: expect.stringContaining('Hello there!')
    }));

    // Second call should be to voice API
    expect(fetch).toHaveBeenNthCalledWith(2, '/api/voice', expect.objectContaining({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: expect.stringContaining('Hello! How can I help you today?')
    }));

    // Verify conversation ID was set
    expect(store.conversationId).toBe('test-conversation-123');
  });

  test('should handle voice recording state transitions', async () => {
    // Start recording
    act(() => {
      store.startRecording();
    });

    expect(store.voiceState.isRecording).toBe(true);
    expect(store.avatarState.isListening).toBe(true);

    // Stop recording
    act(() => {
      store.stopRecording();
    });

    expect(store.voiceState.isRecording).toBe(false);
  });

  test('should handle avatar animation states', async () => {
    // Test thinking state
    act(() => {
      store.updateAvatarState({
        animation: 'thinking',
        emotion: 'thinking'
      });
    });

    expect(store.avatarState.animation).toBe('thinking');
    expect(store.avatarState.emotion).toBe('thinking');

    // Test speaking state
    act(() => {
      store.updateAvatarState({
        animation: 'speaking',
        isSpeaking: true,
        emotion: 'happy'
      });
    });

    expect(store.avatarState.animation).toBe('speaking');
    expect(store.avatarState.isSpeaking).toBe(true);
    expect(store.avatarState.emotion).toBe('happy');

    // Test idle state
    act(() => {
      store.updateAvatarState({
        animation: 'idle',
        isSpeaking: false,
        emotion: 'neutral'
      });
    });

    expect(store.avatarState.animation).toBe('idle');
    expect(store.avatarState.isSpeaking).toBe(false);
    expect(store.avatarState.emotion).toBe('neutral');
  });

  test('should handle audio playback with avatar animations', async () => {
    const mockAudioCallbacks = {};
    
    // Mock audio manager callbacks
    audioManager.setCallbacks = jest.fn((callbacks) => {
      Object.assign(mockAudioCallbacks, callbacks);
    });
    
    audioManager.queueAudio = jest.fn().mockImplementation(async (audioUrl, metadata) => {
      // Simulate audio playback start
      if (mockAudioCallbacks.onPlayStart) {
        mockAudioCallbacks.onPlayStart({ url: audioUrl, metadata });
      }
      
      // Simulate audio playback end after a short delay
      setTimeout(() => {
        if (mockAudioCallbacks.onPlayEnd) {
          mockAudioCallbacks.onPlayEnd({ url: audioUrl, metadata });
        }
      }, 100);
    });

    // Play audio response
    await act(async () => {
      await store.playAudioResponse('blob:mock-audio-url');
    });

    // Verify audio manager was called
    expect(audioManager.setCallbacks).toHaveBeenCalled();
    expect(audioManager.queueAudio).toHaveBeenCalledWith('blob:mock-audio-url');
  });

  test('should handle API errors gracefully', async () => {
    // Mock API error
    fetch.mockRejectedValueOnce(new Error('Network error'));

    await act(async () => {
      try {
        await store.sendMessage('Test message');
      } catch (error) {
        // Error should be caught and handled
      }
    });

    // Should have user message and error message
    expect(store.messages).toHaveLength(2);
    expect(store.messages[1].text).toContain('Sorry, I encountered an error');
    
    // Avatar should be reset to idle
    expect(store.avatarState.animation).toBe('idle');
    expect(store.avatarState.emotion).toBe('neutral');
  });

  test('should handle voice API errors gracefully', async () => {
    // Mock successful chat API but failed voice API
    fetch
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          response: 'Hello! How can I help you today?',
          conversationId: 'test-conversation-123'
        })
      })
      .mockResolvedValueOnce({
        ok: false,
        status: 500
      });

    await act(async () => {
      await store.sendMessage('Hello there!');
    });

    // Should still have both messages (text response should work)
    expect(store.messages).toHaveLength(2);
    expect(store.messages[1].text).toBe('Hello! How can I help you today?');
    
    // Avatar should be reset to idle after voice error
    expect(store.avatarState.animation).toBe('idle');
    expect(store.avatarState.emotion).toBe('neutral');
  });
});