/**
 * Audio Fallback System
 * Handles different audio formats and provides fallback mechanisms
 */

/**
 * Test if an audio URL is playable
 * @param {string} audioUrl - Audio URL to test
 * @returns {Promise<boolean>} True if playable
 */
export async function testAudioPlayback(audioUrl) {
  return new Promise((resolve) => {
    const audio = new Audio();
    
    const cleanup = () => {
      audio.removeEventListener('canplaythrough', onCanPlay);
      audio.removeEventListener('error', onError);
      audio.src = '';
    };
    
    const onCanPlay = () => {
      cleanup();
      resolve(true);
    };
    
    const onError = () => {
      cleanup();
      resolve(false);
    };
    
    audio.addEventListener('canplaythrough', onCanPlay);
    audio.addEventListener('error', onError);
    
    // Set timeout to avoid hanging
    setTimeout(() => {
      cleanup();
      resolve(false);
    }, 5000);
    
    audio.src = audioUrl;
  });
}

/**
 * Convert different audio formats for better compatibility
 * @param {string} audioUrl - Original audio URL
 * @returns {Promise<string>} Compatible audio URL
 */
export async function convertAudioFormat(audioUrl) {
  try {
    // If it's already a data URL, try to use it directly
    if (audioUrl.startsWith('data:')) {
      return audioUrl;
    }
    
    // If it's a blob URL, try to convert to data URL
    if (audioUrl.startsWith('blob:')) {
      const response = await fetch(audioUrl);
      const arrayBuffer = await response.arrayBuffer();
      const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
      return `data:audio/mpeg;base64,${base64}`;
    }
    
    // Return original URL if no conversion needed
    return audioUrl;
  } catch (error) {
    console.error('Error converting audio format:', error);
    return audioUrl; // Return original on error
  }
}

/**
 * Create a robust audio player with fallback mechanisms
 * @param {string} audioUrl - Audio URL to play
 * @param {Object} options - Playback options
 * @returns {Promise<HTMLAudioElement>} Audio element
 */
export async function createRobustAudioPlayer(audioUrl, options = {}) {
  const {
    volume = 1.0,
    autoplay = false,
    preload = 'auto',
    onLoadStart = () => {},
    onCanPlay = () => {},
    onPlay = () => {},
    onPause = () => {},
    onEnded = () => {},
    onError = () => {},
    onTimeUpdate = () => {}
  } = options;
  
  // Try to convert audio format for better compatibility
  const compatibleUrl = await convertAudioFormat(audioUrl);
  
  // Test if the audio is playable
  const isPlayable = await testAudioPlayback(compatibleUrl);
  if (!isPlayable) {
    throw new Error('Audio format not supported or URL not accessible');
  }
  
  const audio = new Audio();
  
  // Set audio properties
  audio.volume = Math.max(0, Math.min(1, volume));
  audio.preload = preload;
  audio.crossOrigin = 'anonymous'; // Help with CORS issues
  
  // Set up event listeners
  audio.addEventListener('loadstart', onLoadStart);
  audio.addEventListener('canplaythrough', onCanPlay);
  audio.addEventListener('play', onPlay);
  audio.addEventListener('pause', onPause);
  audio.addEventListener('ended', onEnded);
  audio.addEventListener('error', (event) => {
    console.error('Audio playback error:', event);
    onError(event);
  });
  audio.addEventListener('timeupdate', onTimeUpdate);
  
  // Set the source
  audio.src = compatibleUrl;
  
  // Auto-play if requested
  if (autoplay) {
    try {
      await audio.play();
    } catch (error) {
      console.error('Auto-play failed:', error);
      onError(error);
    }
  }
  
  return audio;
}

/**
 * Enhanced audio manager with fallback support
 */
export class FallbackAudioManager {
  constructor() {
    this.currentAudio = null;
    this.queue = [];
    this.isPlaying = false;
    this.volume = 1.0;
    this.callbacks = {};
  }
  
  setCallbacks(callbacks) {
    this.callbacks = { ...callbacks };
  }
  
  async playAudio(audioUrl, metadata = {}) {
    try {
      // Stop current audio if playing
      if (this.currentAudio) {
        this.currentAudio.pause();
        this.currentAudio = null;
      }
      
      this.isPlaying = true;
      
      if (this.callbacks.onPlayStart) {
        this.callbacks.onPlayStart({ url: audioUrl, metadata });
      }
      
      // Create robust audio player
      this.currentAudio = await createRobustAudioPlayer(audioUrl, {
        volume: this.volume,
        autoplay: true,
        onCanPlay: () => {
          console.log('Audio ready to play');
        },
        onPlay: () => {
          console.log('Audio playback started');
        },
        onEnded: () => {
          console.log('Audio playback ended');
          this.isPlaying = false;
          this.currentAudio = null;
          
          if (this.callbacks.onPlayEnd) {
            this.callbacks.onPlayEnd({ url: audioUrl, metadata });
          }
          
          // Play next in queue
          this.playNext();
        },
        onError: (error) => {
          console.error('Audio playback error:', error);
          this.isPlaying = false;
          this.currentAudio = null;
          
          if (this.callbacks.onError) {
            this.callbacks.onError(error, { url: audioUrl, metadata });
          }
          
          // Try next in queue
          this.playNext();
        },
        onTimeUpdate: () => {
          if (this.callbacks.onTimeUpdate && this.currentAudio) {
            this.callbacks.onTimeUpdate(
              this.currentAudio.currentTime,
              this.currentAudio.duration,
              { url: audioUrl, metadata }
            );
          }
        }
      });
      
    } catch (error) {
      console.error('Error creating audio player:', error);
      this.isPlaying = false;
      this.currentAudio = null;
      
      if (this.callbacks.onError) {
        this.callbacks.onError(error, { url: audioUrl, metadata });
      }
      
      // Try next in queue
      this.playNext();
    }
  }
  
  async queueAudio(audioUrl, metadata = {}) {
    const audioItem = { url: audioUrl, metadata };
    
    if (!this.isPlaying) {
      // Play immediately if nothing is playing
      await this.playAudio(audioUrl, metadata);
    } else {
      // Add to queue
      this.queue.push(audioItem);
    }
  }
  
  async playNext() {
    if (this.queue.length > 0) {
      const nextItem = this.queue.shift();
      await this.playAudio(nextItem.url, nextItem.metadata);
    }
  }
  
  stop() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio = null;
    }
    
    this.queue = [];
    this.isPlaying = false;
    
    if (this.callbacks.onPlayEnd) {
      this.callbacks.onPlayEnd(null);
    }
  }
  
  pause() {
    if (this.currentAudio && !this.currentAudio.paused) {
      this.currentAudio.pause();
    }
  }
  
  resume() {
    if (this.currentAudio && this.currentAudio.paused) {
      this.currentAudio.play().catch(error => {
        console.error('Error resuming audio:', error);
        if (this.callbacks.onError) {
          this.callbacks.onError(error);
        }
      });
    }
  }
  
  setVolume(volume) {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.currentAudio) {
      this.currentAudio.volume = this.volume;
    }
  }
  
  getIsPlaying() {
    return this.isPlaying && this.currentAudio && !this.currentAudio.paused;
  }
  
  getCurrentProgress() {
    if (!this.currentAudio) {
      return { currentTime: 0, duration: 0, progress: 0 };
    }
    
    const currentTime = this.currentAudio.currentTime || 0;
    const duration = this.currentAudio.duration || 0;
    const progress = duration > 0 ? currentTime / duration : 0;
    
    return { currentTime, duration, progress };
  }
  
  getQueueLength() {
    return this.queue.length;
  }
}

// Create singleton instance
let fallbackAudioManagerInstance = null;

export function getFallbackAudioManager() {
  if (!fallbackAudioManagerInstance) {
    fallbackAudioManagerInstance = new FallbackAudioManager();
  }
  return fallbackAudioManagerInstance;
}

export default {
  testAudioPlayback,
  convertAudioFormat,
  createRobustAudioPlayer,
  FallbackAudioManager,
  getFallbackAudioManager
};