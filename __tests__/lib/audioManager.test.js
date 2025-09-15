/**
 * AudioManager Tests
 * Tests for audio playback, queue management, and avatar synchronization
 */

import AudioManager, { getAudioManager, speakText } from '../../lib/audioManager';

// Mock console.error to suppress expected error messages in tests
const originalConsoleError = console.error;
beforeAll(() => {
  console.error = jest.fn();
});

afterAll(() => {
  console.error = originalConsoleError;
});

// Mock Audio API
const createMockAudio = () => ({
  play: jest.fn().mockResolvedValue(),
  pause: jest.fn(),
  load: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  volume: 1,
  currentTime: 0,
  duration: 0,
  readyState: 4,
  paused: false,
  buffered: {
    length: 1,
    end: jest.fn().mockReturnValue(10)
  }
});

global.Audio = jest.fn().mockImplementation(() => createMockAudio());

// Mock URL.createObjectURL and revokeObjectURL
global.URL.createObjectURL = jest.fn().mockReturnValue('blob:mock-url');
global.URL.revokeObjectURL = jest.fn();

// Mock fetch for voice API
global.fetch = jest.fn();

describe('AudioManager', () => {
  let audioManager;
  let mockAudio;

  beforeEach(() => {
    // Reset the Audio mock
    global.Audio = jest.fn().mockImplementation(() => createMockAudio());
    
    audioManager = new AudioManager();
    mockAudio = createMockAudio();
    jest.clearAllMocks();
    console.error.mockClear();
  });

  afterEach(() => {
    audioManager.destroy();
  });

  describe('Basic Functionality', () => {
    test('should initialize with default values', () => {
      expect(audioManager.getIsPlaying()).toBe(false);
      expect(audioManager.getQueueLength()).toBe(0);
      expect(audioManager.getVolume()).toBe(1.0);
    });

    test('should set and get volume correctly', () => {
      audioManager.setVolume(0.5);
      expect(audioManager.getVolume()).toBe(0.5);

      // Test volume bounds
      audioManager.setVolume(-0.5);
      expect(audioManager.getVolume()).toBe(0);

      audioManager.setVolume(1.5);
      expect(audioManager.getVolume()).toBe(1);
    });

    test('should manage audio queue', async () => {
      expect(audioManager.getQueueLength()).toBe(0);

      // Add multiple items to queue
      audioManager.audioQueue.push({ url: 'test-url-1', metadata: {}, id: 1 });
      audioManager.audioQueue.push({ url: 'test-url-2', metadata: {}, id: 2 });
      expect(audioManager.getQueueLength()).toBe(2);

      audioManager.clearQueue();
      expect(audioManager.getQueueLength()).toBe(0);
    });
  });

  describe('Audio Playback', () => {
    test('should queue and play audio', async () => {
      const mockCallbacks = {
        onPlayStart: jest.fn(),
        onPlayEnd: jest.fn(),
        onError: jest.fn(),
        onTimeUpdate: jest.fn()
      };

      audioManager.setCallbacks(mockCallbacks);

      // Queue audio
      await audioManager.queueAudio('test-url', { text: 'test text' });

      expect(Audio).toHaveBeenCalledWith('test-url');
      
      // Get the created audio instance
      const createdAudio = Audio.mock.results[Audio.mock.results.length - 1].value;
      expect(createdAudio.addEventListener).toHaveBeenCalledWith('play', expect.any(Function));
      expect(createdAudio.addEventListener).toHaveBeenCalledWith('ended', expect.any(Function));
      expect(createdAudio.addEventListener).toHaveBeenCalledWith('error', expect.any(Function));
      expect(createdAudio.addEventListener).toHaveBeenCalledWith('timeupdate', expect.any(Function));
    });

    test('should handle audio playback errors', async () => {
      const mockError = new Error('Playback failed');
      
      // Mock Audio constructor to return an audio element that fails to play
      global.Audio = jest.fn().mockImplementation(() => ({
        ...createMockAudio(),
        play: jest.fn().mockRejectedValue(mockError)
      }));

      const mockCallbacks = {
        onError: jest.fn()
      };
      audioManager.setCallbacks(mockCallbacks);

      await audioManager.queueAudio('invalid-url');

      expect(mockCallbacks.onError).toHaveBeenCalledWith(mockError, expect.any(Object));
    });

    test('should pause and resume audio', () => {
      const mockCurrentAudio = createMockAudio();
      audioManager.currentAudio = mockCurrentAudio;
      mockCurrentAudio.paused = false;

      audioManager.pause();
      expect(mockCurrentAudio.pause).toHaveBeenCalled();

      mockCurrentAudio.paused = true;
      audioManager.resume();
      expect(mockCurrentAudio.play).toHaveBeenCalled();
    });

    test('should stop audio and clear queue', () => {
      const mockCurrentAudio = createMockAudio();
      audioManager.currentAudio = mockCurrentAudio;
      audioManager.audioQueue = ['url1', 'url2'];
      audioManager.isPlaying = true;

      const mockCallbacks = {
        onPlayEnd: jest.fn()
      };
      audioManager.setCallbacks(mockCallbacks);

      audioManager.stop();

      expect(mockCurrentAudio.pause).toHaveBeenCalled();
      expect(audioManager.currentAudio).toBeNull();
      expect(audioManager.audioQueue).toEqual([]);
      expect(audioManager.isPlaying).toBe(false);
      expect(mockCallbacks.onPlayEnd).toHaveBeenCalledWith(null);
    });
  });

  describe('Progress and Loading State', () => {
    test('should get current progress', () => {
      // No audio
      let progress = audioManager.getCurrentProgress();
      expect(progress).toEqual({ currentTime: 0, duration: 0, progress: 0 });

      // With audio
      const mockCurrentAudio = createMockAudio();
      audioManager.currentAudio = mockCurrentAudio;
      mockCurrentAudio.currentTime = 5;
      mockCurrentAudio.duration = 10;

      progress = audioManager.getCurrentProgress();
      expect(progress).toEqual({ currentTime: 5, duration: 10, progress: 0.5 });
    });

    test('should get loading state', () => {
      // No audio
      let loadingState = audioManager.getLoadingState();
      expect(loadingState).toEqual({ isLoading: false, canPlay: false, buffered: 0 });

      // With audio
      const mockCurrentAudio = createMockAudio();
      audioManager.currentAudio = mockCurrentAudio;
      mockCurrentAudio.readyState = 2; // HAVE_CURRENT_DATA (loading)
      mockCurrentAudio.duration = 10;

      loadingState = audioManager.getLoadingState();
      expect(loadingState.isLoading).toBe(true);
      expect(loadingState.canPlay).toBe(false);
      expect(loadingState.buffered).toBe(1); // 10/10 = 1
    });
  });

  describe('Audio Caching', () => {
    test('should cache and retrieve audio URLs', () => {
      const key = 'test-key';
      const url = 'test-url';

      audioManager.cacheAudio(key, url);
      expect(audioManager.getCachedAudio(key)).toBe(url);

      expect(audioManager.getCachedAudio('non-existent')).toBeNull();
    });

    test('should respect cache size limit', () => {
      audioManager.maxCacheSize = 2;

      audioManager.cacheAudio('key1', 'url1');
      audioManager.cacheAudio('key2', 'url2');
      audioManager.cacheAudio('key3', 'url3'); // Should evict key1

      expect(audioManager.getCachedAudio('key1')).toBeNull();
      expect(audioManager.getCachedAudio('key2')).toBe('url2');
      expect(audioManager.getCachedAudio('key3')).toBe('url3');
    });

    test('should clear cache and revoke blob URLs', () => {
      audioManager.cacheAudio('blob-key', 'blob:test-url');
      audioManager.cacheAudio('http-key', 'http://test-url');

      audioManager.clearCache();

      expect(audioManager.getCachedAudio('blob-key')).toBeNull();
      expect(audioManager.getCachedAudio('http-key')).toBeNull();
      expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test-url');
    });
  });

  describe('Audio Preloading', () => {
    test('should preload audio successfully', async () => {
      const mockPreloadAudio = {
        addEventListener: jest.fn((event, callback) => {
          if (event === 'canplaythrough') {
            setTimeout(callback, 10);
          }
        }),
        load: jest.fn()
      };

      global.Audio = jest.fn().mockReturnValue(mockPreloadAudio);

      const result = await audioManager.preloadAudio('test-url');

      expect(result).toBe(true);
      expect(mockPreloadAudio.load).toHaveBeenCalled();
    });

    test('should handle preload errors', async () => {
      const mockPreloadAudio = {
        addEventListener: jest.fn((event, callback) => {
          if (event === 'error') {
            setTimeout(callback, 10);
          }
        }),
        load: jest.fn()
      };

      global.Audio = jest.fn().mockReturnValue(mockPreloadAudio);

      const result = await audioManager.preloadAudio('invalid-url');

      expect(result).toBe(false);
    });
  });

  describe('Singleton Pattern', () => {
    test('should return same instance from getAudioManager', () => {
      const instance1 = getAudioManager();
      const instance2 = getAudioManager();

      expect(instance1).toBe(instance2);
      expect(instance1).toBeInstanceOf(AudioManager);
    });
  });

  describe('speakText Utility', () => {
    beforeEach(() => {
      fetch.mockClear();
    });

    test('should call voice API and queue audio', async () => {
      const mockResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue({
          success: true,
          audioUrl: 'test-audio-url',
          duration: 5.0,
          cached: false
        })
      };

      fetch.mockResolvedValue(mockResponse);

      const result = await speakText('Hello world', {
        voiceSettings: { stability: 0.5 }
      });

      expect(result).toBe(true);
      expect(fetch).toHaveBeenCalledWith('/api/voice', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: 'Hello world',
          voiceSettings: { stability: 0.5 },
          modelId: undefined,
          useCache: true
        }),
      });
    });

    test('should handle voice API errors', async () => {
      fetch.mockResolvedValue({
        ok: false,
        status: 500
      });

      const result = await speakText('Hello world');

      expect(result).toBe(false);
    });

    test('should handle network errors', async () => {
      fetch.mockRejectedValue(new Error('Network error'));

      const result = await speakText('Hello world');

      expect(result).toBe(false);
    });
  });

  describe('Cleanup', () => {
    test('should clean up resources on destroy', () => {
      const mockCurrentAudio = createMockAudio();
      audioManager.currentAudio = mockCurrentAudio;
      audioManager.cacheAudio('test', 'blob:test-url');
      audioManager.setCallbacks({
        onPlayStart: jest.fn(),
        onPlayEnd: jest.fn(),
        onError: jest.fn()
      });

      audioManager.destroy();

      expect(mockCurrentAudio.pause).toHaveBeenCalled();
      expect(audioManager.currentAudio).toBeNull();
      expect(audioManager.onPlayStart).toBeNull();
      expect(audioManager.onPlayEnd).toBeNull();
      expect(audioManager.onError).toBeNull();
      expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test-url');
    });
  });
});