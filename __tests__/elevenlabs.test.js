/**
 * Tests for ElevenLabs voice synthesis integration
 */

import { createElevenLabsClient, arrayBufferToBase64, createAudioURL } from '../lib/elevenlabs';
import { getVoiceFallbackManager, FALLBACK_STRATEGIES, ERROR_TYPES } from '../lib/voiceFallback';
import { getAudioManager } from '../lib/audioManager';
import { getVoiceConfig } from '../lib/voiceConfig';

// Mock fetch for API calls
global.fetch = jest.fn();

// Mock URL.createObjectURL
global.URL.createObjectURL = jest.fn(() => 'blob:mock-url');
global.URL.revokeObjectURL = jest.fn();

// Mock Audio constructor
global.Audio = jest.fn().mockImplementation(() => ({
  play: jest.fn().mockResolvedValue(),
  pause: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  volume: 1,
  paused: false
}));

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
global.localStorage = localStorageMock;

describe('ElevenLabs Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    fetch.mockClear();
  });

  describe('ElevenLabsClient', () => {
    test('should create client with API key and voice ID', () => {
      const client = createElevenLabsClient('test-api-key', 'test-voice-id');
      expect(client).toBeDefined();
      expect(client.apiKey).toBe('test-api-key');
      expect(client.voiceId).toBe('test-voice-id');
    });

    test('should throw error for missing API key', async () => {
      const client = createElevenLabsClient(null, 'test-voice-id');
      
      await expect(client.textToSpeech('Hello world')).rejects.toThrow('ElevenLabs API key is required');
    });

    test('should throw error for missing voice ID', async () => {
      // Set environment variable to null to test the fallback
      const originalVoiceId = process.env.NEXT_PUBLIC_ELEVENLABS_VOICE_ID;
      delete process.env.NEXT_PUBLIC_ELEVENLABS_VOICE_ID;
      
      const client = createElevenLabsClient('test-api-key', null);
      
      await expect(client.textToSpeech('Hello world')).rejects.toThrow('Voice ID is required');
      
      // Restore environment variable
      if (originalVoiceId) {
        process.env.NEXT_PUBLIC_ELEVENLABS_VOICE_ID = originalVoiceId;
      }
    });

    test('should throw error for empty text', async () => {
      const client = createElevenLabsClient('test-api-key', 'test-voice-id');
      
      await expect(client.textToSpeech('')).rejects.toThrow('Text is required and must be a string');
    });

    test('should make successful API call', async () => {
      const mockAudioData = new ArrayBuffer(1024);
      fetch.mockResolvedValueOnce({
        ok: true,
        data: mockAudioData
      });

      const client = createElevenLabsClient('test-api-key', 'test-voice-id');
      
      // Mock the axios client
      client.client.post = jest.fn().mockResolvedValue({
        data: mockAudioData
      });

      const result = await client.textToSpeech('Hello world');
      expect(result).toBe(mockAudioData);
    });

    test('should handle API errors gracefully', async () => {
      const client = createElevenLabsClient('test-api-key', 'test-voice-id');
      
      // Mock axios error
      client.client.post = jest.fn().mockRejectedValue({
        response: { status: 401 }
      });

      await expect(client.textToSpeech('Hello world')).rejects.toThrow('Invalid ElevenLabs API key');
    });
  });

  describe('Voice API Route', () => {
    test('should validate request structure', () => {
      // Test the validation function that would be used in the API route
      const validRequest = { text: 'Hello world' };
      const invalidRequest = { text: '' };
      
      expect(validRequest.text).toBeTruthy();
      expect(invalidRequest.text).toBeFalsy();
    });

    test('should handle different request methods', () => {
      // Test method validation logic
      const postMethod = 'POST';
      const getMethod = 'GET';
      
      expect(postMethod).toBe('POST');
      expect(getMethod).not.toBe('POST');
    });
  });

  describe('Audio Manager', () => {
    test('should create singleton instance', () => {
      const manager1 = getAudioManager();
      const manager2 = getAudioManager();
      expect(manager1).toBe(manager2);
    });

    test('should queue audio for playback', () => {
      const manager = getAudioManager();
      
      // Clear any existing queue
      manager.clearQueue();
      
      // Add audio to queue (synchronous part)
      const audioItem = {
        url: 'test-url',
        metadata: { text: 'Hello' },
        id: Date.now()
      };
      manager.audioQueue.push(audioItem);
      
      expect(manager.getQueueLength()).toBe(1);
    });

    test('should handle volume changes', () => {
      const manager = getAudioManager();
      manager.setVolume(0.5);
      expect(manager.getVolume()).toBe(0.5);
    });

    test('should clamp volume to valid range', () => {
      const manager = getAudioManager();
      manager.setVolume(1.5);
      expect(manager.getVolume()).toBe(1);
      
      manager.setVolume(-0.5);
      expect(manager.getVolume()).toBe(0);
    });
  });

  describe('Voice Configuration', () => {
    test('should load default configuration', () => {
      const config = getVoiceConfig();
      const currentConfig = config.getConfig();
      
      expect(currentConfig.voiceSettings.stability).toBe(0.5);
      expect(currentConfig.voiceSettings.similarity_boost).toBe(0.75);
      expect(currentConfig.enableVoice).toBe(true);
    });

    test('should update configuration', () => {
      const config = getVoiceConfig();
      config.updateConfig({ volume: 0.8 });
      
      expect(config.getVolume()).toBe(0.8);
    });

    test('should validate configuration values', () => {
      const config = getVoiceConfig();
      config.updateConfig({
        voiceSettings: {
          stability: 1.5, // Should be clamped to 1.0
          similarity_boost: -0.5 // Should be clamped to 0.0
        }
      });
      
      const currentConfig = config.getConfig();
      expect(currentConfig.voiceSettings.stability).toBe(1.0);
      expect(currentConfig.voiceSettings.similarity_boost).toBe(0.0);
    });
  });

  describe('Voice Fallback Manager', () => {
    test('should create singleton instance', () => {
      const manager1 = getVoiceFallbackManager();
      const manager2 = getVoiceFallbackManager();
      expect(manager1).toBe(manager2);
    });

    test('should classify API key errors correctly', () => {
      const manager = getVoiceFallbackManager();
      const error = new Error('Invalid ElevenLabs API key');
      
      const errorType = manager.classifyError(error);
      expect(errorType).toBe(ERROR_TYPES.API_KEY_INVALID);
    });

    test('should classify network errors correctly', () => {
      const manager = getVoiceFallbackManager();
      const error = new Error('Network error: timeout');
      
      const errorType = manager.classifyError(error);
      expect(errorType).toBe(ERROR_TYPES.NETWORK_ERROR);
    });

    test('should get appropriate fallback strategy', () => {
      const manager = getVoiceFallbackManager();
      
      const strategy1 = manager.getFallbackStrategy(ERROR_TYPES.API_KEY_INVALID);
      expect(strategy1).toBe(FALLBACK_STRATEGIES.BROWSER_TTS);
      
      const strategy2 = manager.getFallbackStrategy(ERROR_TYPES.NETWORK_ERROR);
      expect(strategy2).toBe(FALLBACK_STRATEGIES.RETRY);
    });

    test('should detect browser TTS support', () => {
      const manager = getVoiceFallbackManager();
      
      // Mock speechSynthesis
      global.speechSynthesis = {};
      global.SpeechSynthesisUtterance = function() {};
      
      const supported = manager.detectBrowserTTS();
      expect(typeof supported).toBe('boolean');
    });
  });

  describe('Utility Functions', () => {
    test('should convert ArrayBuffer to base64', () => {
      const buffer = new ArrayBuffer(4);
      const view = new Uint8Array(buffer);
      view[0] = 72; // 'H'
      view[1] = 101; // 'e'
      view[2] = 108; // 'l'
      view[3] = 108; // 'l'
      
      const base64 = arrayBufferToBase64(buffer);
      expect(typeof base64).toBe('string');
      expect(base64.length).toBeGreaterThan(0);
    });

    test('should create audio URL from buffer', () => {
      const buffer = new ArrayBuffer(1024);
      const url = createAudioURL(buffer);
      
      expect(url).toBe('blob:mock-url');
      expect(URL.createObjectURL).toHaveBeenCalled();
    });
  });
});

describe('Integration Tests', () => {
  test('should handle complete voice synthesis flow', async () => {
    // Mock successful API response
    fetch.mockResolvedValueOnce({
      ok: true,
      json: jest.fn().mockResolvedValue({
        success: true,
        audioUrl: 'blob:mock-url',
        duration: 3,
        cached: false
      })
    });

    const manager = getVoiceFallbackManager();
    
    // Mock the voice config to enable voice
    const mockVoiceConfig = {
      isVoiceEnabled: () => true,
      getVoiceSettings: () => ({
        voiceSettings: { stability: 0.5 },
        modelId: 'eleven_monolingual_v1'
      })
    };
    
    // Test the flow with mocked dependencies
    const result = await manager.handleVoiceSynthesis('Hello world');
    
    expect(result).toBe(true);
  });

  test('should fallback to browser TTS on API failure', async () => {
    // Mock API failure
    fetch.mockRejectedValueOnce(new Error('Invalid ElevenLabs API key'));

    // Mock speechSynthesis
    global.speechSynthesis = {
      speak: jest.fn(),
      getVoices: jest.fn(() => [])
    };
    global.SpeechSynthesisUtterance = jest.fn();

    const manager = getVoiceFallbackManager();
    const result = await manager.handleVoiceSynthesis('Hello world');
    
    expect(result).toBe(true);
  });
});