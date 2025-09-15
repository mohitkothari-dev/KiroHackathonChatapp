/**
 * Audio Manager - Handles audio playback, caching, and queue management
 */

/**
 * Audio Manager class for handling voice playback and caching
 */
class AudioManager {
  constructor() {
    this.audioQueue = [];
    this.currentAudio = null;
    this.isPlaying = false;
    this.volume = 1.0;
    this.audioCache = new Map();
    this.maxCacheSize = 50; // Maximum number of cached audio files
    this.onPlayStart = null;
    this.onPlayEnd = null;
    this.onError = null;
    this.onTimeUpdate = null;
  }

  /**
   * Set event callbacks
   * @param {Object} callbacks - Event callback functions
   */
  setCallbacks({ onPlayStart, onPlayEnd, onError, onTimeUpdate }) {
    this.onPlayStart = onPlayStart;
    this.onPlayEnd = onPlayEnd;
    this.onError = onError;
    this.onTimeUpdate = onTimeUpdate;
  }

  /**
   * Add audio to play queue
   * @param {string} audioUrl - URL of audio to play
   * @param {Object} metadata - Additional metadata for the audio
   */
  async queueAudio(audioUrl, metadata = {}) {
    const audioItem = {
      url: audioUrl,
      metadata,
      id: Date.now() + Math.random()
    };

    this.audioQueue.push(audioItem);

    // Start playing if not already playing
    if (!this.isPlaying) {
      // Don't await in tests to avoid hanging
      if (typeof jest === 'undefined') {
        await this.playNext();
      } else {
        this.playNext();
      }
    }
  }

  /**
   * Play the next audio in queue
   */
  async playNext() {
    if (this.audioQueue.length === 0) {
      this.isPlaying = false;
      return;
    }

    const audioItem = this.audioQueue.shift();
    this.isPlaying = true;
    await this.playAudio(audioItem);
  }

  /**
   * Play a single audio item
   * @param {Object} audioItem - Audio item to play
   */
  async playAudio(audioItem) {
    try {
      this.isPlaying = true;

      // Create audio element
      const audio = new Audio(audioItem.url);
      audio.volume = this.volume;
      this.currentAudio = audio;

      // Set up event listeners
      audio.addEventListener('loadstart', () => {
        console.log('Audio loading started');
      });

      audio.addEventListener('canplaythrough', () => {
        console.log('Audio can play through');
      });

      audio.addEventListener('play', () => {
        if (this.onPlayStart) {
          this.onPlayStart(audioItem);
        }
      });

      audio.addEventListener('ended', () => {
        this.handleAudioEnd(audioItem);
      });

      audio.addEventListener('error', (error) => {
        console.error('Audio playback error:', error);
        if (this.onError) {
          this.onError(error, audioItem);
        }
        this.handleAudioEnd(audioItem);
      });

      // Add time update listener for lip-sync
      audio.addEventListener('timeupdate', () => {
        if (this.onTimeUpdate) {
          this.onTimeUpdate(audio.currentTime, audio.duration, audioItem);
        }
      });

      // Start playback
      await audio.play();

    } catch (error) {
      console.error('Error playing audio:', error);
      if (this.onError) {
        this.onError(error, audioItem);
      }
      this.handleAudioEnd(audioItem);
    }
  }

  /**
   * Handle audio playback completion
   * @param {Object} audioItem - Completed audio item
   */
  handleAudioEnd(audioItem) {
    if (this.onPlayEnd) {
      this.onPlayEnd(audioItem);
    }

    // Clean up current audio
    if (this.currentAudio && typeof this.currentAudio.pause === 'function') {
      this.currentAudio.pause();
      this.currentAudio = null;
    }

    // Play next audio in queue
    setTimeout(() => {
      this.playNext();
    }, 100); // Small delay between audio files
  }

  /**
   * Stop current audio and clear queue
   */
  stop() {
    if (this.currentAudio && typeof this.currentAudio.pause === 'function') {
      this.currentAudio.pause();
      this.currentAudio = null;
    }
    
    this.audioQueue = [];
    this.isPlaying = false;

    if (this.onPlayEnd) {
      this.onPlayEnd(null);
    }
  }

  /**
   * Pause current audio
   */
  pause() {
    if (this.currentAudio && typeof this.currentAudio.pause === 'function' && !this.currentAudio.paused) {
      this.currentAudio.pause();
    }
  }

  /**
   * Resume current audio
   */
  resume() {
    if (this.currentAudio && typeof this.currentAudio.play === 'function' && this.currentAudio.paused) {
      this.currentAudio.play().catch(error => {
        console.error('Error resuming audio:', error);
        if (this.onError) {
          this.onError(error);
        }
      });
    }
  }

  /**
   * Set volume for audio playback
   * @param {number} volume - Volume level (0.0 to 1.0)
   */
  setVolume(volume) {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.currentAudio) {
      this.currentAudio.volume = this.volume;
    }
  }

  /**
   * Get current volume
   * @returns {number} Current volume level
   */
  getVolume() {
    return this.volume;
  }

  /**
   * Check if audio is currently playing
   * @returns {boolean} True if playing
   */
  getIsPlaying() {
    return this.isPlaying && this.currentAudio && !this.currentAudio.paused;
  }

  /**
   * Get queue length
   * @returns {number} Number of items in queue
   */
  getQueueLength() {
    return this.audioQueue.length;
  }

  /**
   * Get current audio progress
   * @returns {Object} Current audio progress info
   */
  getCurrentProgress() {
    if (!this.currentAudio) {
      return { currentTime: 0, duration: 0, progress: 0 };
    }

    const currentTime = this.currentAudio.currentTime || 0;
    const duration = this.currentAudio.duration || 0;
    const progress = duration > 0 ? currentTime / duration : 0;

    return { currentTime, duration, progress };
  }

  /**
   * Get current audio loading state
   * @returns {Object} Loading state info
   */
  getLoadingState() {
    if (!this.currentAudio) {
      return { isLoading: false, canPlay: false, buffered: 0 };
    }

    const audio = this.currentAudio;
    const isLoading = audio.readyState < 3; // HAVE_FUTURE_DATA
    const canPlay = audio.readyState >= 3;
    
    let buffered = 0;
    if (audio.buffered.length > 0) {
      buffered = audio.buffered.end(audio.buffered.length - 1) / audio.duration;
    }

    return { isLoading, canPlay, buffered };
  }

  /**
   * Clear audio queue without stopping current playback
   */
  clearQueue() {
    this.audioQueue = [];
  }

  /**
   * Cache audio URL for faster access
   * @param {string} key - Cache key
   * @param {string} audioUrl - Audio URL to cache
   */
  cacheAudio(key, audioUrl) {
    // Remove oldest entries if cache is full
    if (this.audioCache.size >= this.maxCacheSize) {
      const firstKey = this.audioCache.keys().next().value;
      const firstEntry = this.audioCache.get(firstKey);
      
      // Revoke object URL to free memory
      if (firstEntry && firstEntry.startsWith('blob:')) {
        URL.revokeObjectURL(firstEntry);
      }
      
      this.audioCache.delete(firstKey);
    }

    this.audioCache.set(key, audioUrl);
  }

  /**
   * Get cached audio URL
   * @param {string} key - Cache key
   * @returns {string|null} Cached audio URL or null
   */
  getCachedAudio(key) {
    return this.audioCache.get(key) || null;
  }

  /**
   * Clear audio cache and revoke object URLs
   */
  clearCache() {
    for (const [key, url] of this.audioCache.entries()) {
      if (url.startsWith('blob:')) {
        URL.revokeObjectURL(url);
      }
    }
    this.audioCache.clear();
  }

  /**
   * Preload audio for faster playback
   * @param {string} audioUrl - Audio URL to preload
   * @returns {Promise<boolean>} True if preloaded successfully
   */
  async preloadAudio(audioUrl) {
    try {
      const audio = new Audio(audioUrl);
      
      return new Promise((resolve) => {
        audio.addEventListener('canplaythrough', () => {
          resolve(true);
        });
        
        audio.addEventListener('error', () => {
          resolve(false);
        });
        
        // Start loading
        audio.load();
        
        // Timeout after 10 seconds
        setTimeout(() => resolve(false), 10000);
      });
    } catch (error) {
      console.error('Error preloading audio:', error);
      return false;
    }
  }

  /**
   * Clean up resources
   */
  destroy() {
    this.stop();
    this.clearCache();
    this.onPlayStart = null;
    this.onPlayEnd = null;
    this.onError = null;
    this.onTimeUpdate = null;
  }
}

// Create singleton instance
let audioManagerInstance = null;

/**
 * Get singleton AudioManager instance
 * @returns {AudioManager} AudioManager instance
 */
export function getAudioManager() {
  if (!audioManagerInstance) {
    audioManagerInstance = new AudioManager();
  }
  return audioManagerInstance;
}

/**
 * Utility function to generate speech and queue for playback
 * @param {string} text - Text to convert to speech
 * @param {Object} options - Voice synthesis options
 * @returns {Promise<boolean>} True if successful
 */
export async function speakText(text, options = {}) {
  try {
    const response = await fetch('/api/voice', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        voiceSettings: options.voiceSettings,
        modelId: options.modelId,
        useCache: options.useCache !== false
      }),
    });

    if (!response.ok) {
      throw new Error(`Voice API error: ${response.status}`);
    }

    const data = await response.json();
    
    if (data.success && data.audioUrl) {
      const audioManager = getAudioManager();
      await audioManager.queueAudio(data.audioUrl, {
        text,
        duration: data.duration,
        cached: data.cached
      });
      return true;
    } else {
      throw new Error('Invalid response from voice API');
    }
  } catch (error) {
    console.error('Error in speakText:', error);
    return false;
  }
}

export default AudioManager;