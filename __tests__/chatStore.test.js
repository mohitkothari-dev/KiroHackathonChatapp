import { renderHook, act } from '@testing-library/react';
import { 
  useChatStore, 
  useMessages, 
  useIsLoading, 
  useAvatarState,
  useVoiceState,
  useAudioState,
  useChatActions,
  useAvatarActions,
  useVoiceActions,
  useAudioActions
} from '../lib/chatStore';

// Mock crypto.randomUUID for consistent testing
Object.defineProperty(global, 'crypto', {
  value: {
    randomUUID: jest.fn(() => 'test-uuid-123')
  }
});

// Mock window for voice support detection
Object.defineProperty(window, 'webkitSpeechRecognition', {
  value: jest.fn(),
  writable: true
});

describe('ChatStore', () => {
  beforeEach(() => {
    // Reset store before each test
    const { result } = renderHook(() => useChatStore());
    act(() => {
      result.current.resetStore();
    });
  });

  describe('Message Management', () => {
    test('should add messages correctly', () => {
      const { result } = renderHook(() => useChatStore());
      
      act(() => {
        result.current.addMessage('Hello', 'user');
      });

      expect(result.current.messages).toHaveLength(1);
      expect(result.current.messages[0]).toMatchObject({
        id: 'test-uuid-123',
        text: 'Hello',
        sender: 'user',
        audioUrl: null
      });
      expect(result.current.messages[0].timestamp).toBeInstanceOf(Date);
    });

    test('should add message with audio URL', () => {
      const { result } = renderHook(() => useChatStore());
      
      act(() => {
        result.current.addMessage('Hello', 'ai', 'audio-url.mp3');
      });

      expect(result.current.messages[0].audioUrl).toBe('audio-url.mp3');
    });

    test('should update existing message', () => {
      const { result } = renderHook(() => useChatStore());
      
      act(() => {
        result.current.addMessage('Hello', 'user');
      });

      const messageId = result.current.messages[0].id;

      act(() => {
        result.current.updateMessage(messageId, { text: 'Updated Hello' });
      });

      expect(result.current.messages[0].text).toBe('Updated Hello');
    });

    test('should clear all messages', () => {
      const { result } = renderHook(() => useChatStore());
      
      act(() => {
        result.current.addMessage('Hello', 'user');
        result.current.addMessage('Hi there', 'ai');
      });

      expect(result.current.messages).toHaveLength(2);

      act(() => {
        result.current.clearMessages();
      });

      expect(result.current.messages).toHaveLength(0);
    });

    test('should manage loading state', () => {
      const { result } = renderHook(() => useChatStore());
      
      expect(result.current.isLoading).toBe(false);

      act(() => {
        result.current.setLoading(true);
      });

      expect(result.current.isLoading).toBe(true);

      act(() => {
        result.current.setLoading(false);
      });

      expect(result.current.isLoading).toBe(false);
    });

    test('should manage current input', () => {
      const { result } = renderHook(() => useChatStore());
      
      expect(result.current.currentInput).toBe('');

      act(() => {
        result.current.setCurrentInput('Test input');
      });

      expect(result.current.currentInput).toBe('Test input');
    });
  });

  describe('Avatar State Management', () => {
    test('should update avatar state', () => {
      const { result } = renderHook(() => useChatStore());
      
      act(() => {
        result.current.updateAvatarState({
          isListening: true,
          emotion: 'happy'
        });
      });

      expect(result.current.avatarState.isListening).toBe(true);
      expect(result.current.avatarState.emotion).toBe('happy');
      expect(result.current.avatarState.lastInteraction).toBeInstanceOf(Date);
    });

    test('should set avatar emotion', () => {
      const { result } = renderHook(() => useChatStore());
      
      act(() => {
        result.current.setAvatarEmotion('thinking');
      });

      expect(result.current.avatarState.emotion).toBe('thinking');
    });

    test('should set avatar animation', () => {
      const { result } = renderHook(() => useChatStore());
      
      act(() => {
        result.current.setAvatarAnimation('speaking');
      });

      expect(result.current.avatarState.animation).toBe('speaking');
    });

    test('should reset avatar state', () => {
      const { result } = renderHook(() => useChatStore());
      
      // Modify avatar state
      act(() => {
        result.current.updateAvatarState({
          isListening: true,
          isSpeaking: true,
          emotion: 'happy'
        });
      });

      // Reset avatar state
      act(() => {
        result.current.resetAvatarState();
      });

      expect(result.current.avatarState).toMatchObject({
        isListening: false,
        isSpeaking: false,
        emotion: 'neutral',
        animation: 'idle',
        lastInteraction: null
      });
    });
  });

  describe('Voice Recording State', () => {
    test('should start recording', () => {
      const { result } = renderHook(() => useChatStore());
      
      act(() => {
        result.current.startRecording();
      });

      expect(result.current.voiceState.isRecording).toBe(true);
      expect(result.current.voiceState.error).toBe(null);
      expect(result.current.voiceState.transcription).toBe('');
    });

    test('should stop recording', () => {
      const { result } = renderHook(() => useChatStore());
      
      act(() => {
        result.current.startRecording();
        result.current.stopRecording();
      });

      expect(result.current.voiceState.isRecording).toBe(false);
    });

    test('should set voice processing state', () => {
      const { result } = renderHook(() => useChatStore());
      
      act(() => {
        result.current.setVoiceProcessing(true);
      });

      expect(result.current.voiceState.isProcessing).toBe(true);
    });

    test('should set transcription', () => {
      const { result } = renderHook(() => useChatStore());
      
      act(() => {
        result.current.setTranscription('Hello world');
      });

      expect(result.current.voiceState.transcription).toBe('Hello world');
    });

    test('should handle voice errors', () => {
      const { result } = renderHook(() => useChatStore());
      
      act(() => {
        result.current.startRecording();
        result.current.setVoiceError('Microphone not available');
      });

      expect(result.current.voiceState.error).toBe('Microphone not available');
      expect(result.current.voiceState.isRecording).toBe(false);
      expect(result.current.voiceState.isProcessing).toBe(false);
    });

    test('should clear voice errors', () => {
      const { result } = renderHook(() => useChatStore());
      
      act(() => {
        result.current.setVoiceError('Test error');
        result.current.clearVoiceError();
      });

      expect(result.current.voiceState.error).toBe(null);
    });
  });

  describe('Audio Playback State', () => {
    test('should set audio playing state', () => {
      const { result } = renderHook(() => useChatStore());
      
      act(() => {
        result.current.setAudioPlaying(true, 'audio-url.mp3');
      });

      expect(result.current.audioState.isPlaying).toBe(true);
      expect(result.current.audioState.currentAudioUrl).toBe('audio-url.mp3');
    });

    test('should manage audio queue', () => {
      const { result } = renderHook(() => useChatStore());
      
      act(() => {
        result.current.addToAudioQueue('audio1.mp3');
        result.current.addToAudioQueue('audio2.mp3');
      });

      expect(result.current.audioState.queue).toEqual(['audio1.mp3', 'audio2.mp3']);

      act(() => {
        result.current.removeFromAudioQueue('audio1.mp3');
      });

      expect(result.current.audioState.queue).toEqual(['audio2.mp3']);

      act(() => {
        result.current.clearAudioQueue();
      });

      expect(result.current.audioState.queue).toEqual([]);
    });

    test('should set audio volume with bounds', () => {
      const { result } = renderHook(() => useChatStore());
      
      // Test normal volume
      act(() => {
        result.current.setAudioVolume(0.5);
      });
      expect(result.current.audioState.volume).toBe(0.5);

      // Test volume above maximum
      act(() => {
        result.current.setAudioVolume(1.5);
      });
      expect(result.current.audioState.volume).toBe(1);

      // Test volume below minimum
      act(() => {
        result.current.setAudioVolume(-0.5);
      });
      expect(result.current.audioState.volume).toBe(0);
    });

    test('should handle audio errors', () => {
      const { result } = renderHook(() => useChatStore());
      
      act(() => {
        result.current.setAudioError('Audio playback failed');
      });

      expect(result.current.audioState.error).toBe('Audio playback failed');

      act(() => {
        result.current.clearAudioError();
      });

      expect(result.current.audioState.error).toBe(null);
    });
  });

  describe('Settings Management', () => {
    test('should update settings', () => {
      const { result } = renderHook(() => useChatStore());
      
      act(() => {
        result.current.updateSettings({
          voiceEnabled: false,
          theme: 'office'
        });
      });

      expect(result.current.settings.voiceEnabled).toBe(false);
      expect(result.current.settings.theme).toBe('office');
      expect(result.current.settings.autoPlay).toBe(true); // Should remain unchanged
    });

    test('should toggle voice enabled', () => {
      const { result } = renderHook(() => useChatStore());
      
      // Initial state should be true
      expect(result.current.settings.voiceEnabled).toBe(true);

      act(() => {
        result.current.toggleVoiceEnabled();
      });

      expect(result.current.settings.voiceEnabled).toBe(false);

      act(() => {
        result.current.toggleVoiceEnabled();
      });

      expect(result.current.settings.voiceEnabled).toBe(true);
    });
  });

  describe('Complex Actions', () => {
    test('should send message and update states correctly', async () => {
      const { result } = renderHook(() => useChatStore());
      
      await act(async () => {
        await result.current.sendMessage('Hello AI');
      });

      // Check that user message was added
      expect(result.current.messages).toHaveLength(2); // User + AI response
      expect(result.current.messages[0]).toMatchObject({
        text: 'Hello AI',
        sender: 'user'
      });

      // Check that AI response was added
      expect(result.current.messages[1].sender).toBe('ai');
      expect(result.current.messages[1].text).toContain('Hello AI');

      // Check that loading state was managed
      expect(result.current.isLoading).toBe(false);

      // Check that current input was cleared
      expect(result.current.currentInput).toBe('');
    });

    test('should process voice input correctly', async () => {
      const { result } = renderHook(() => useChatStore());
      const mockAudioBlob = new Blob(['audio data'], { type: 'audio/wav' });
      
      await act(async () => {
        await result.current.processVoiceInput(mockAudioBlob);
      });

      // Check that transcription was set
      expect(result.current.voiceState.transcription).toBe('This is a simulated transcription');

      // Check that message was sent
      expect(result.current.messages).toHaveLength(2); // User + AI response

      // Check that processing state was reset
      expect(result.current.voiceState.isProcessing).toBe(false);
    });

    test('should handle voice input error when not supported', async () => {
      // Mock unsupported browser
      const { result } = renderHook(() => useChatStore());
      
      // Manually set voice as unsupported
      act(() => {
        result.current.voiceState.isSupported = false;
      });

      const mockAudioBlob = new Blob(['audio data'], { type: 'audio/wav' });
      
      await expect(
        act(async () => {
          await result.current.processVoiceInput(mockAudioBlob);
        })
      ).rejects.toThrow('Voice input is not supported in this browser');
    });

    test('should play audio response and update avatar', async () => {
      const { result } = renderHook(() => useChatStore());
      
      await act(async () => {
        await result.current.playAudioResponse('test-audio.mp3');
      });

      // Audio should be finished playing
      expect(result.current.audioState.isPlaying).toBe(false);
      
      // Avatar should be back to idle
      expect(result.current.avatarState.isSpeaking).toBe(false);
      expect(result.current.avatarState.animation).toBe('idle');
    });
  });

  describe('Utility Functions', () => {
    test('should get last message', () => {
      const { result } = renderHook(() => useChatStore());
      
      act(() => {
        result.current.addMessage('First', 'user');
        result.current.addMessage('Second', 'ai');
      });

      const lastMessage = result.current.getLastMessage();
      expect(lastMessage.text).toBe('Second');
      expect(lastMessage.sender).toBe('ai');
    });

    test('should get messages by type', () => {
      const { result } = renderHook(() => useChatStore());
      
      act(() => {
        result.current.addMessage('User 1', 'user');
        result.current.addMessage('AI 1', 'ai');
        result.current.addMessage('User 2', 'user');
      });

      const userMessages = result.current.getMessagesByType('user');
      expect(userMessages).toHaveLength(2);
      expect(userMessages[0].text).toBe('User 1');
      expect(userMessages[1].text).toBe('User 2');

      const aiMessages = result.current.getMessagesByType('ai');
      expect(aiMessages).toHaveLength(1);
      expect(aiMessages[0].text).toBe('AI 1');
    });

    test('should check if has active audio', () => {
      const { result } = renderHook(() => useChatStore());
      
      expect(result.current.hasActiveAudio()).toBe(false);

      act(() => {
        result.current.setAudioPlaying(true);
      });

      expect(result.current.hasActiveAudio()).toBe(true);

      act(() => {
        result.current.setAudioPlaying(false);
        result.current.addToAudioQueue('audio.mp3');
      });

      expect(result.current.hasActiveAudio()).toBe(true);
    });

    test('should check if can send message', () => {
      const { result } = renderHook(() => useChatStore());
      
      // Empty input
      expect(result.current.canSendMessage()).toBe(false);

      // With input
      act(() => {
        result.current.setCurrentInput('Hello');
      });
      expect(result.current.canSendMessage()).toBe(true);

      // While loading
      act(() => {
        result.current.setLoading(true);
      });
      expect(result.current.canSendMessage()).toBe(false);

      // While processing voice
      act(() => {
        result.current.setLoading(false);
        result.current.setVoiceProcessing(true);
      });
      expect(result.current.canSendMessage()).toBe(false);
    });
  });

  describe('Selector Hooks', () => {
    test('should use individual selectors correctly', () => {
      const { result: messagesResult } = renderHook(() => useMessages());
      const { result: loadingResult } = renderHook(() => useIsLoading());
      const { result: avatarResult } = renderHook(() => useAvatarState());
      const { result: voiceResult } = renderHook(() => useVoiceState());
      const { result: audioResult } = renderHook(() => useAudioState());

      expect(messagesResult.current).toEqual([]);
      expect(loadingResult.current).toBe(false);
      expect(avatarResult.current.emotion).toBe('neutral');
      expect(voiceResult.current.isRecording).toBe(false);
      expect(audioResult.current.isPlaying).toBe(false);
    });

    test('should use action selectors correctly', () => {
      const { result: sendMessage } = renderHook(() => useChatActions());
      const { result: updateAvatarState } = renderHook(() => useAvatarActions());
      const { result: startRecording } = renderHook(() => useVoiceActions());
      const { result: playAudioResponse } = renderHook(() => useAudioActions());

      expect(typeof sendMessage.current).toBe('function');
      expect(typeof updateAvatarState.current).toBe('function');
      expect(typeof startRecording.current).toBe('function');
      expect(typeof playAudioResponse.current).toBe('function');
    });
  });

  describe('Store Reset', () => {
    test('should reset store to initial state', () => {
      const { result } = renderHook(() => useChatStore());
      
      // Modify state
      act(() => {
        result.current.addMessage('Test', 'user');
        result.current.setLoading(true);
        result.current.setCurrentInput('Test input');
        result.current.updateAvatarState({ emotion: 'happy' });
        result.current.startRecording();
        result.current.setAudioPlaying(true);
      });

      // Reset store
      act(() => {
        result.current.resetStore();
      });

      // Check that everything is reset
      expect(result.current.messages).toEqual([]);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.currentInput).toBe('');
      expect(result.current.avatarState.emotion).toBe('neutral');
      expect(result.current.voiceState.isRecording).toBe(false);
      expect(result.current.audioState.isPlaying).toBe(false);
    });
  });
});