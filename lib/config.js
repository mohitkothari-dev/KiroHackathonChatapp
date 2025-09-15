/**
 * Application configuration management
 * Handles environment variables and provides validation
 */

// Check if we're on the client side
const isClient = typeof window !== 'undefined';

// Environment variable configuration
export const config = {
  // Google Gemini AI configuration
  gemini: {
    apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY,
    model: 'gemini-2.0-flash-exp',
    maxTokens: parseInt(process.env.NEXT_PUBLIC_MAX_TOKENS) || 2048,
  },
  
  // ElevenLabs API configuration
  elevenlabs: {
    apiKey: process.env.NEXT_PUBLIC_ELEVENLABS_API_KEY,
    voiceId: process.env.NEXT_PUBLIC_ELEVENLABS_VOICE_ID || 'pNInz6obpgDQGcFmaJgB',
    baseUrl: 'https://api.elevenlabs.io/v1',
    settings: {
      stability: 0.5,
      similarityBoost: 0.5,
    },
  },
  
  // Application configuration
  app: {
    name: process.env.NEXT_PUBLIC_APP_NAME || 'AI Chatbot',
    maxConversationHistory: 20,
    audioFormat: 'mp3',
  },
  
  // 3D Scene configuration
  scene: {
    cameraPosition: [0, 1.5, 5],
    avatarPosition: [0, 0, 0],
    environmentPreset: 'city',
  },
};

/**
 * Validates that all required environment variables are present
 * @returns {Object} Validation result with success status and missing keys
 */
export function validateConfig() {
  const requiredKeys = [
    'NEXT_PUBLIC_GEMINI_API_KEY',
    'NEXT_PUBLIC_ELEVENLABS_API_KEY',
  ];
  
  const missing = requiredKeys.filter(key => !process.env[key]);
  
  return {
    isValid: missing.length === 0,
    missing,
    warnings: [],
  };
}

/**
 * Gets configuration value with fallback
 * @param {string} path - Dot notation path to config value
 * @param {*} fallback - Fallback value if not found
 * @returns {*} Configuration value or fallback
 */
export function getConfigValue(path, fallback = null) {
  const keys = path.split('.');
  let value = config;
  
  for (const key of keys) {
    if (value && typeof value === 'object' && key in value) {
      value = value[key];
    } else {
      return fallback;
    }
  }
  
  return value;
}

/**
 * Checks if the application is running in development mode
 * @returns {boolean} True if in development
 */
export function isDevelopment() {
  return process.env.NODE_ENV === 'development';
}

/**
 * Checks if the application is running in production mode
 * @returns {boolean} True if in production
 */
export function isProduction() {
  return process.env.NODE_ENV === 'production';
}