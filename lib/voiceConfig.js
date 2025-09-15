/**
 * Voice Configuration Management
 * Handles voice settings, preferences, and configuration
 */

import { useState, useEffect, useCallback } from 'react';

// Default voice configuration
export const DEFAULT_VOICE_CONFIG = {
  // ElevenLabs voice settings
  voiceSettings: {
    stability: 0.5,           // Voice stability (0.0 - 1.0)
    similarity_boost: 0.75,   // Voice similarity boost (0.0 - 1.0)
    style: 0.0,              // Voice style exaggeration (0.0 - 1.0)
    use_speaker_boost: true   // Enable speaker boost
  },
  
  // Model configuration
  modelId: 'eleven_monolingual_v1', // Default model
  
  // Playback settings
  volume: 1.0,              // Audio volume (0.0 - 1.0)
  speed: 1.0,               // Playback speed (0.5 - 2.0)
  
  // Feature toggles
  enableVoice: true,        // Enable voice synthesis
  enableCache: true,        // Enable audio caching
  autoPlay: true,           // Auto-play responses
  
  // Quality settings
  quality: 'standard',      // 'low', 'standard', 'high'
  
  // Accessibility
  reducedMotion: false,     // Reduce animations during speech
  highContrast: false       // High contrast mode
};

// Available ElevenLabs models
export const AVAILABLE_MODELS = [
  {
    id: 'eleven_monolingual_v1',
    name: 'Eleven Monolingual v1',
    description: 'High quality English-only model',
    languages: ['en']
  },
  {
    id: 'eleven_multilingual_v1',
    name: 'Eleven Multilingual v1',
    description: 'Supports multiple languages',
    languages: ['en', 'es', 'fr', 'de', 'it', 'pt', 'pl', 'hi']
  },
  {
    id: 'eleven_multilingual_v2',
    name: 'Eleven Multilingual v2',
    description: 'Latest multilingual model with improved quality',
    languages: ['en', 'es', 'fr', 'de', 'it', 'pt', 'pl', 'hi', 'ja', 'ko', 'zh']
  }
];

// Voice quality presets
export const QUALITY_PRESETS = {
  low: {
    voiceSettings: {
      stability: 0.3,
      similarity_boost: 0.5,
      style: 0.0,
      use_speaker_boost: false
    },
    modelId: 'eleven_monolingual_v1'
  },
  standard: {
    voiceSettings: {
      stability: 0.5,
      similarity_boost: 0.75,
      style: 0.0,
      use_speaker_boost: true
    },
    modelId: 'eleven_monolingual_v1'
  },
  high: {
    voiceSettings: {
      stability: 0.7,
      similarity_boost: 0.85,
      style: 0.1,
      use_speaker_boost: true
    },
    modelId: 'eleven_multilingual_v2'
  }
};

/**
 * Voice Configuration Manager
 */
class VoiceConfigManager {
  constructor() {
    this.config = { ...DEFAULT_VOICE_CONFIG };
    this.listeners = new Set();
    this.storageKey = 'voiceConfig';
    
    // Load saved configuration
    this.loadConfig();
  }

  /**
   * Load configuration from localStorage
   */
  loadConfig() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const saved = localStorage.getItem(this.storageKey);
        if (saved) {
          const parsedConfig = JSON.parse(saved);
          this.config = { ...DEFAULT_VOICE_CONFIG, ...parsedConfig };
        }
      }
    } catch (error) {
      console.error('Error loading voice config:', error);
    }
  }

  /**
   * Save configuration to localStorage
   */
  saveConfig() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(this.storageKey, JSON.stringify(this.config));
      }
    } catch (error) {
      console.error('Error saving voice config:', error);
    }
  }

  /**
   * Get current configuration
   * @returns {Object} Current voice configuration
   */
  getConfig() {
    return { ...this.config };
  }

  /**
   * Update configuration
   * @param {Object} updates - Configuration updates
   */
  updateConfig(updates) {
    const oldConfig = { ...this.config };
    this.config = { ...this.config, ...updates };
    
    // Validate configuration
    this.validateConfig();
    
    // Save to localStorage
    this.saveConfig();
    
    // Notify listeners
    this.notifyListeners(oldConfig, this.config);
  }

  /**
   * Reset configuration to defaults
   */
  resetConfig() {
    this.updateConfig(DEFAULT_VOICE_CONFIG);
  }

  /**
   * Apply quality preset
   * @param {string} quality - Quality level ('low', 'standard', 'high')
   */
  setQualityPreset(quality) {
    if (QUALITY_PRESETS[quality]) {
      this.updateConfig({
        ...QUALITY_PRESETS[quality],
        quality
      });
    }
  }

  /**
   * Validate configuration values
   */
  validateConfig() {
    // Clamp voice settings to valid ranges
    if (this.config.voiceSettings) {
      this.config.voiceSettings.stability = Math.max(0, Math.min(1, this.config.voiceSettings.stability));
      this.config.voiceSettings.similarity_boost = Math.max(0, Math.min(1, this.config.voiceSettings.similarity_boost));
      this.config.voiceSettings.style = Math.max(0, Math.min(1, this.config.voiceSettings.style));
    }

    // Clamp volume and speed
    this.config.volume = Math.max(0, Math.min(1, this.config.volume));
    this.config.speed = Math.max(0.5, Math.min(2, this.config.speed));

    // Validate model ID
    const validModels = AVAILABLE_MODELS.map(m => m.id);
    if (!validModels.includes(this.config.modelId)) {
      this.config.modelId = DEFAULT_VOICE_CONFIG.modelId;
    }

    // Validate quality setting
    if (!QUALITY_PRESETS[this.config.quality]) {
      this.config.quality = DEFAULT_VOICE_CONFIG.quality;
    }
  }

  /**
   * Add configuration change listener
   * @param {Function} listener - Callback function
   */
  addListener(listener) {
    this.listeners.add(listener);
  }

  /**
   * Remove configuration change listener
   * @param {Function} listener - Callback function
   */
  removeListener(listener) {
    this.listeners.delete(listener);
  }

  /**
   * Notify all listeners of configuration changes
   * @param {Object} oldConfig - Previous configuration
   * @param {Object} newConfig - New configuration
   */
  notifyListeners(oldConfig, newConfig) {
    this.listeners.forEach(listener => {
      try {
        listener(newConfig, oldConfig);
      } catch (error) {
        console.error('Error in config listener:', error);
      }
    });
  }

  /**
   * Get voice settings for API calls
   * @returns {Object} Voice settings object
   */
  getVoiceSettings() {
    return {
      voiceSettings: this.config.voiceSettings,
      modelId: this.config.modelId,
      useCache: this.config.enableCache
    };
  }

  /**
   * Check if voice synthesis is enabled
   * @returns {boolean} True if enabled
   */
  isVoiceEnabled() {
    return this.config.enableVoice;
  }

  /**
   * Get current volume setting
   * @returns {number} Volume level (0.0 - 1.0)
   */
  getVolume() {
    return this.config.volume;
  }

  /**
   * Get current speed setting
   * @returns {number} Speed multiplier (0.5 - 2.0)
   */
  getSpeed() {
    return this.config.speed;
  }

  /**
   * Export configuration for backup
   * @returns {string} JSON string of configuration
   */
  exportConfig() {
    return JSON.stringify(this.config, null, 2);
  }

  /**
   * Import configuration from backup
   * @param {string} configJson - JSON string of configuration
   * @returns {boolean} True if successful
   */
  importConfig(configJson) {
    try {
      const importedConfig = JSON.parse(configJson);
      this.updateConfig(importedConfig);
      return true;
    } catch (error) {
      console.error('Error importing config:', error);
      return false;
    }
  }
}

// Create singleton instance
let voiceConfigInstance = null;

/**
 * Get singleton VoiceConfigManager instance
 * @returns {VoiceConfigManager} VoiceConfigManager instance
 */
export function getVoiceConfig() {
  if (!voiceConfigInstance) {
    voiceConfigInstance = new VoiceConfigManager();
  }
  return voiceConfigInstance;
}

/**
 * Hook for React components to use voice configuration
 * @returns {Object} Configuration and update function
 */
export function useVoiceConfig() {
  const [config, setConfig] = useState(() => getVoiceConfig().getConfig());

  useEffect(() => {
    const voiceConfig = getVoiceConfig();
    
    const handleConfigChange = (newConfig) => {
      setConfig(newConfig);
    };

    voiceConfig.addListener(handleConfigChange);
    
    return () => {
      voiceConfig.removeListener(handleConfigChange);
    };
  }, []);

  const updateConfig = useCallback((updates) => {
    getVoiceConfig().updateConfig(updates);
  }, []);

  return {
    config,
    updateConfig,
    resetConfig: () => getVoiceConfig().resetConfig(),
    setQualityPreset: (quality) => getVoiceConfig().setQualityPreset(quality)
  };
}

export default VoiceConfigManager;