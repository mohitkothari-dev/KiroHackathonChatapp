/**
 * Integration tests for voice synthesis functionality
 */

import { speakWithFallback } from '../../lib/voiceFallback';
import { getVoiceConfig } from '../../lib/voiceConfig';
import { getAudioManager } from '../../lib/audioManager';

// Mock environment variables
process.env.NEXT_PUBLIC_ELEVENLABS_API_KEY = 'test-api-key';
process.env.NEXT_PUBLIC_ELEVENLABS_VOICE_ID = 'test-voice-id';

// Mock fetch
global.fetch = jest.fn();

// Mock Audio and URL APIs
global.Audio = jest.fn().mockImplementation(() => ({
  play: jest.fn().mockResolvedValue(),
  pause: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  volume: 1,
  paused: false
}));

global.URL.createObjectURL = jest.fn(() => 'blob:mock-url');
global.URL.revokeObjectURL = jest.fn();

// Mock localStorage
global.localStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};

describe('Voice Synthesis Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    fetch.mockClear();
  });

  test('should successfully synthesize speech with ElevenLabs', async () => {
    // Mock successful API response
    fetch.mockResolvedValueOnce({
      ok: true,
      json: jest.fn().mockResolvedValue({
        success: true,
        audioUrl: 'blob:mock-audio-url',
        duration: 3,
        cached: false
      })
    });

    const result = await speakWithFallback('Hello, this is a test message');
    expect(result).toBe(true);
    expect(fetch).toHaveBeenCalledWith('/api/voice', expect.objectContaining({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }));
  });

  test('should fallback to text-only when API fails', async () => {
    // Mock API failure
    fetch.mockRejectedValueOnce(new Error('API Error'));

    const result = await speakWithFallback('Hello, this should fallback');
    expect(result).toBe(true); // Should still return true for text-only fallback
  });

  test('should use voice configuration settings', () => {
    const voiceConfig = getVoiceConfig();
    const settings = voiceConfig.getVoiceSettings();
    
    expect(settings).toHaveProperty('voiceSettings');
    expect(settings).toHaveProperty('modelId');
    expect(settings.voiceSettings).toHaveProperty('stability');
    expect(settings.voiceSettings).toHaveProperty('similarity_boost');
  });

  test('should manage audio queue properly', () => {
    const audioManager = getAudioManager();
    
    // Clear queue
    audioManager.clearQueue();
    expect(audioManager.getQueueLength()).toBe(0);
    
    // Add items to queue
    audioManager.audioQueue.push({ url: 'test1', id: 1 });
    audioManager.audioQueue.push({ url: 'test2', id: 2 });
    
    expect(audioManager.getQueueLength()).toBe(2);
    
    // Clear queue again
    audioManager.clearQueue();
    expect(audioManager.getQueueLength()).toBe(0);
  });

  test('should handle voice configuration updates', () => {
    const voiceConfig = getVoiceConfig();
    
    // Update volume
    voiceConfig.updateConfig({ volume: 0.7 });
    expect(voiceConfig.getVolume()).toBe(0.7);
    
    // Update voice settings
    voiceConfig.updateConfig({
      voiceSettings: {
        stability: 0.8,
        similarity_boost: 0.9
      }
    });
    
    const settings = voiceConfig.getConfig();
    expect(settings.voiceSettings.stability).toBe(0.8);
    expect(settings.voiceSettings.similarity_boost).toBe(0.9);
  });

  test('should validate configuration values', () => {
    const voiceConfig = getVoiceConfig();
    
    // Test volume clamping
    voiceConfig.updateConfig({ volume: 1.5 });
    expect(voiceConfig.getVolume()).toBe(1.0);
    
    voiceConfig.updateConfig({ volume: -0.5 });
    expect(voiceConfig.getVolume()).toBe(0.0);
    
    // Test voice settings clamping
    voiceConfig.updateConfig({
      voiceSettings: {
        stability: 2.0,
        similarity_boost: -1.0
      }
    });
    
    const settings = voiceConfig.getConfig();
    expect(settings.voiceSettings.stability).toBe(1.0);
    expect(settings.voiceSettings.similarity_boost).toBe(0.0);
  });

  test('should handle audio manager callbacks', () => {
    const audioManager = getAudioManager();
    const mockCallbacks = {
      onPlayStart: jest.fn(),
      onPlayEnd: jest.fn(),
      onError: jest.fn()
    };
    
    audioManager.setCallbacks(mockCallbacks);
    
    expect(audioManager.onPlayStart).toBe(mockCallbacks.onPlayStart);
    expect(audioManager.onPlayEnd).toBe(mockCallbacks.onPlayEnd);
    expect(audioManager.onError).toBe(mockCallbacks.onError);
  });
});