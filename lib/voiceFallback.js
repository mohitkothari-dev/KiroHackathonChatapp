/**
 * Voice Synthesis Fallback System
 * Handles graceful degradation when voice synthesis fails
 */

import { getAudioManager } from './audioManager';
import { getVoiceConfig } from './voiceConfig';

// Fallback strategies
export const FALLBACK_STRATEGIES = {
  TEXT_ONLY: 'text_only',
  BROWSER_TTS: 'browser_tts',
  RETRY: 'retry',
  SILENT: 'silent'
};

// Error types for different fallback strategies
export const ERROR_TYPES = {
  API_KEY_INVALID: 'api_key_invalid',
  VOICE_ID_INVALID: 'voice_id_invalid',
  NETWORK_ERROR: 'network_error',
  QUOTA_EXCEEDED: 'quota_exceeded',
  SERVICE_UNAVAILABLE: 'service_unavailable',
  UNKNOWN: 'unknown'
};

/**
 * Voice Fallback Manager
 */
class VoiceFallbackManager {
  constructor() {
    this.fallbackStrategy = FALLBACK_STRATEGIES.BROWSER_TTS;
    this.retryAttempts = 3;
    this.retryDelay = 1000; // 1 second
    this.errorCallbacks = new Set();
    this.fallbackCallbacks = new Set();
    
    // Browser TTS support detection
    this.browserTTSSupported = this.detectBrowserTTS();
  }

  /**
   * Detect if browser supports Speech Synthesis API
   * @returns {boolean} True if supported
   */
  detectBrowserTTS() {
    return typeof window !== 'undefined' && 
           'speechSynthesis' in window && 
           'SpeechSynthesisUtterance' in window;
  }

  /**
   * Classify error type for appropriate fallback strategy
   * @param {Error} error - Error object
   * @returns {string} Error type
   */
  classifyError(error) {
    const message = error.message.toLowerCase();
    
    if (message.includes('invalid') && message.includes('api key')) {
      return ERROR_TYPES.API_KEY_INVALID;
    }
    
    if (message.includes('invalid') && message.includes('voice')) {
      return ERROR_TYPES.VOICE_ID_INVALID;
    }
    
    if (message.includes('network') || message.includes('timeout')) {
      return ERROR_TYPES.NETWORK_ERROR;
    }
    
    if (message.includes('quota') || message.includes('limit')) {
      return ERROR_TYPES.QUOTA_EXCEEDED;
    }
    
    if (message.includes('service') || message.includes('unavailable')) {
      return ERROR_TYPES.SERVICE_UNAVAILABLE;
    }
    
    return ERROR_TYPES.UNKNOWN;
  }

  /**
   * Get appropriate fallback strategy for error type
   * @param {string} errorType - Error type
   * @returns {string} Fallback strategy
   */
  getFallbackStrategy(errorType) {
    switch (errorType) {
      case ERROR_TYPES.API_KEY_INVALID:
      case ERROR_TYPES.VOICE_ID_INVALID:
        return FALLBACK_STRATEGIES.BROWSER_TTS;
      
      case ERROR_TYPES.NETWORK_ERROR:
      case ERROR_TYPES.SERVICE_UNAVAILABLE:
        return FALLBACK_STRATEGIES.RETRY;
      
      case ERROR_TYPES.QUOTA_EXCEEDED:
        return FALLBACK_STRATEGIES.BROWSER_TTS;
      
      default:
        return this.fallbackStrategy;
    }
  }

  /**
   * Handle voice synthesis with fallback
   * @param {string} text - Text to synthesize
   * @param {Object} options - Synthesis options
   * @returns {Promise<boolean>} True if successful
   */
  async handleVoiceSynthesis(text, options = {}) {
    const voiceConfig = getVoiceConfig();
    
    // Check if voice is enabled
    if (!voiceConfig.isVoiceEnabled()) {
      return this.handleFallback(text, FALLBACK_STRATEGIES.TEXT_ONLY, null);
    }

    let lastError = null;
    let attempts = 0;

    while (attempts < this.retryAttempts) {
      try {
        // Attempt ElevenLabs synthesis
        const success = await this.attemptElevenLabsSynthesis(text, options);
        if (success) {
          return true;
        }
      } catch (error) {
        lastError = error;
        console.error(`Voice synthesis attempt ${attempts + 1} failed:`, error);
        
        const errorType = this.classifyError(error);
        const strategy = this.getFallbackStrategy(errorType);
        
        // If not a retry strategy, handle fallback immediately
        if (strategy !== FALLBACK_STRATEGIES.RETRY) {
          return this.handleFallback(text, strategy, error);
        }
        
        attempts++;
        
        // Wait before retry
        if (attempts < this.retryAttempts) {
          await this.delay(this.retryDelay * attempts);
        }
      }
    }

    // All retries failed, use fallback
    const errorType = this.classifyError(lastError);
    const strategy = this.getFallbackStrategy(errorType);
    return this.handleFallback(text, strategy, lastError);
  }

  /**
   * Attempt ElevenLabs voice synthesis
   * @param {string} text - Text to synthesize
   * @param {Object} options - Synthesis options
   * @returns {Promise<boolean>} True if successful
   */
  async attemptElevenLabsSynthesis(text, options) {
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
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    
    if (data.success && data.audioUrl) {
      const audioManager = getAudioManager();
      await audioManager.queueAudio(data.audioUrl, {
        text,
        duration: data.duration,
        cached: data.cached,
        source: 'elevenlabs'
      });
      return true;
    }

    throw new Error('Invalid response from voice API');
  }

  /**
   * Handle fallback strategy
   * @param {string} text - Text to handle
   * @param {string} strategy - Fallback strategy
   * @param {Error} error - Original error
   * @returns {Promise<boolean>} True if handled successfully
   */
  async handleFallback(text, strategy, error) {
    console.log(`Using fallback strategy: ${strategy}`);
    
    // Notify error callbacks
    this.notifyErrorCallbacks(error, strategy);
    
    switch (strategy) {
      case FALLBACK_STRATEGIES.BROWSER_TTS:
        return this.useBrowserTTS(text);
      
      case FALLBACK_STRATEGIES.TEXT_ONLY:
        return this.useTextOnly(text);
      
      case FALLBACK_STRATEGIES.SILENT:
        return this.useSilent(text);
      
      default:
        return this.useTextOnly(text);
    }
  }

  /**
   * Use browser Speech Synthesis API as fallback
   * @param {string} text - Text to speak
   * @returns {Promise<boolean>} True if successful
   */
  async useBrowserTTS(text) {
    if (!this.browserTTSSupported) {
      console.warn('Browser TTS not supported, falling back to text-only');
      return this.useTextOnly(text);
    }

    try {
      const utterance = new SpeechSynthesisUtterance(text);
      const voiceConfig = getVoiceConfig();
      
      // Configure utterance
      utterance.volume = voiceConfig.getVolume();
      utterance.rate = voiceConfig.getSpeed();
      utterance.pitch = 1.0;
      
      // Try to use a natural-sounding voice
      const voices = speechSynthesis.getVoices();
      const preferredVoice = voices.find(voice => 
        voice.lang.startsWith('en') && 
        (voice.name.includes('Natural') || voice.name.includes('Enhanced'))
      ) || voices.find(voice => voice.lang.startsWith('en'));
      
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      // Set up event handlers
      utterance.onstart = () => {
        const audioManager = getAudioManager();
        if (audioManager.onPlayStart) {
          audioManager.onPlayStart({
            metadata: { text, source: 'browser_tts' }
          });
        }
      };

      utterance.onend = () => {
        const audioManager = getAudioManager();
        if (audioManager.onPlayEnd) {
          audioManager.onPlayEnd({
            metadata: { text, source: 'browser_tts' }
          });
        }
      };

      utterance.onerror = (event) => {
        console.error('Browser TTS error:', event);
        this.useTextOnly(text);
      };

      // Speak the text
      speechSynthesis.speak(utterance);
      
      // Notify fallback callbacks
      this.notifyFallbackCallbacks('browser_tts', text);
      
      return true;
    } catch (error) {
      console.error('Browser TTS failed:', error);
      return this.useTextOnly(text);
    }
  }

  /**
   * Use text-only display (no audio)
   * @param {string} text - Text to display
   * @returns {boolean} Always true
   */
  useTextOnly(text) {
    console.log('Using text-only fallback for:', text.substring(0, 50) + '...');
    
    // Notify fallback callbacks
    this.notifyFallbackCallbacks('text_only', text);
    
    return true;
  }

  /**
   * Use silent mode (no audio or special handling)
   * @param {string} text - Text (ignored)
   * @returns {boolean} Always true
   */
  useSilent(text) {
    console.log('Using silent fallback');
    
    // Notify fallback callbacks
    this.notifyFallbackCallbacks('silent', text);
    
    return true;
  }

  /**
   * Add error callback
   * @param {Function} callback - Error callback function
   */
  addErrorCallback(callback) {
    this.errorCallbacks.add(callback);
  }

  /**
   * Remove error callback
   * @param {Function} callback - Error callback function
   */
  removeErrorCallback(callback) {
    this.errorCallbacks.delete(callback);
  }

  /**
   * Add fallback callback
   * @param {Function} callback - Fallback callback function
   */
  addFallbackCallback(callback) {
    this.fallbackCallbacks.add(callback);
  }

  /**
   * Remove fallback callback
   * @param {Function} callback - Fallback callback function
   */
  removeFallbackCallback(callback) {
    this.fallbackCallbacks.delete(callback);
  }

  /**
   * Notify error callbacks
   * @param {Error} error - Error object
   * @param {string} strategy - Fallback strategy used
   */
  notifyErrorCallbacks(error, strategy) {
    this.errorCallbacks.forEach(callback => {
      try {
        callback(error, strategy);
      } catch (err) {
        console.error('Error in error callback:', err);
      }
    });
  }

  /**
   * Notify fallback callbacks
   * @param {string} strategy - Fallback strategy used
   * @param {string} text - Text being processed
   */
  notifyFallbackCallbacks(strategy, text) {
    this.fallbackCallbacks.forEach(callback => {
      try {
        callback(strategy, text);
      } catch (err) {
        console.error('Error in fallback callback:', err);
      }
    });
  }

  /**
   * Set default fallback strategy
   * @param {string} strategy - Fallback strategy
   */
  setFallbackStrategy(strategy) {
    if (Object.values(FALLBACK_STRATEGIES).includes(strategy)) {
      this.fallbackStrategy = strategy;
    }
  }

  /**
   * Set retry configuration
   * @param {number} attempts - Number of retry attempts
   * @param {number} delay - Delay between retries in ms
   */
  setRetryConfig(attempts, delay) {
    this.retryAttempts = Math.max(1, attempts);
    this.retryDelay = Math.max(100, delay);
  }

  /**
   * Delay utility function
   * @param {number} ms - Milliseconds to delay
   * @returns {Promise} Promise that resolves after delay
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Create singleton instance
let fallbackManagerInstance = null;

/**
 * Get singleton VoiceFallbackManager instance
 * @returns {VoiceFallbackManager} VoiceFallbackManager instance
 */
export function getVoiceFallbackManager() {
  if (!fallbackManagerInstance) {
    fallbackManagerInstance = new VoiceFallbackManager();
  }
  return fallbackManagerInstance;
}

/**
 * Utility function to speak text with automatic fallback handling
 * @param {string} text - Text to speak
 * @param {Object} options - Voice synthesis options
 * @returns {Promise<boolean>} True if successful
 */
export async function speakWithFallback(text, options = {}) {
  const fallbackManager = getVoiceFallbackManager();
  return fallbackManager.handleVoiceSynthesis(text, options);
}

export default VoiceFallbackManager;