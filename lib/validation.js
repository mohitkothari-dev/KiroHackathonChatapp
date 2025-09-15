/**
 * API key validation utilities
 * Provides functions to validate API keys and configuration
 */

import { config } from './config.js';

/**
 * Validates Google Gemini API key format
 * @param {string} apiKey - The API key to validate
 * @returns {Object} Validation result
 */
export function validateGeminiApiKey(apiKey) {
  if (!apiKey) {
    return {
      isValid: false,
      error: 'Gemini API key is required',
      code: 'MISSING_KEY',
    };
  }
  
  // Gemini API keys typically start with 'AIza' and are 39 characters long
  if (!apiKey.startsWith('AIza') || apiKey.length !== 39) {
    return {
      isValid: false,
      error: 'Invalid Gemini API key format',
      code: 'INVALID_FORMAT',
    };
  }
  
  return {
    isValid: true,
    error: null,
    code: 'VALID',
  };
}

/**
 * Validates ElevenLabs API key format
 * @param {string} apiKey - The API key to validate
 * @returns {Object} Validation result
 */
export function validateElevenLabsApiKey(apiKey) {
  if (!apiKey) {
    return {
      isValid: false,
      error: 'ElevenLabs API key is required',
      code: 'MISSING_KEY',
    };
  }
  
  // ElevenLabs API keys are typically 32 characters long hexadecimal strings
  if (apiKey.length !== 32 || !/^[a-f0-9]+$/i.test(apiKey)) {
    return {
      isValid: false,
      error: 'Invalid ElevenLabs API key format',
      code: 'INVALID_FORMAT',
    };
  }
  
  return {
    isValid: true,
    error: null,
    code: 'VALID',
  };
}

/**
 * Validates ElevenLabs voice ID format
 * @param {string} voiceId - The voice ID to validate
 * @returns {Object} Validation result
 */
export function validateVoiceId(voiceId) {
  if (!voiceId) {
    return {
      isValid: false,
      error: 'Voice ID is required',
      code: 'MISSING_VOICE_ID',
    };
  }
  
  // Voice IDs are typically 20 characters long alphanumeric strings
  if (voiceId.length !== 20 || !/^[a-zA-Z0-9]+$/.test(voiceId)) {
    return {
      isValid: false,
      error: 'Invalid voice ID format',
      code: 'INVALID_FORMAT',
    };
  }
  
  return {
    isValid: true,
    error: null,
    code: 'VALID',
  };
}

/**
 * Validates all API keys and configuration
 * @returns {Object} Complete validation result
 */
export function validateAllApiKeys() {
  const results = {
    gemini: validateGeminiApiKey(config.gemini.apiKey),
    elevenlabs: validateElevenLabsApiKey(config.elevenlabs.apiKey),
    voiceId: validateVoiceId(config.elevenlabs.voiceId),
  };
  
  const allValid = Object.values(results).every(result => result.isValid);
  const errors = Object.entries(results)
    .filter(([, result]) => !result.isValid)
    .map(([service, result]) => ({
      service,
      error: result.error,
      code: result.code,
    }));
  
  return {
    isValid: allValid,
    results,
    errors,
    summary: allValid 
      ? 'All API keys are valid' 
      : `${errors.length} validation error(s) found`,
  };
}

/**
 * Tests API key by making a simple request
 * @param {string} service - Service to test ('gemini' or 'elevenlabs')
 * @returns {Promise<Object>} Test result
 */
export async function testApiKey(service) {
  try {
    switch (service) {
      case 'gemini':
        // Test with a simple request to Gemini
        const response = await fetch('/api/test-gemini', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ test: true }),
        });
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        return {
          success: true,
          message: 'Gemini API key is working',
          service: 'gemini',
        };
        
      case 'elevenlabs':
        // Test with a simple request to ElevenLabs
        const voiceResponse = await fetch('/api/test-voice', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ test: true }),
        });
        
        if (!voiceResponse.ok) {
          throw new Error(`HTTP ${voiceResponse.status}: ${voiceResponse.statusText}`);
        }
        
        return {
          success: true,
          message: 'ElevenLabs API key is working',
          service: 'elevenlabs',
        };
        
      default:
        throw new Error(`Unknown service: ${service}`);
    }
  } catch (error) {
    return {
      success: false,
      message: error.message,
      service,
      error: error.name,
    };
  }
}

/**
 * Gets user-friendly error messages for validation codes
 * @param {string} code - Error code
 * @returns {string} User-friendly message
 */
export function getValidationMessage(code) {
  const messages = {
    MISSING_KEY: 'API key is missing. Please check your environment variables.',
    INVALID_FORMAT: 'API key format is invalid. Please verify the key is correct.',
    MISSING_VOICE_ID: 'Voice ID is missing. Please set NEXT_PUBLIC_ELEVENLABS_VOICE_ID.',
    VALID: 'Configuration is valid.',
  };
  
  return messages[code] || 'Unknown validation error.';
}