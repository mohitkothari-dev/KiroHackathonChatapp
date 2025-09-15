/**
 * ElevenLabs API Integration
 * Handles text-to-speech conversion with voice synthesis
 */

import axios from 'axios';

const ELEVENLABS_BASE_URL = 'https://api.elevenlabs.io/v1';

// Default voice settings for natural speech
const DEFAULT_VOICE_SETTINGS = {
  stability: 0.5,
  similarity_boost: 0.75,
  style: 0.0,
  use_speaker_boost: true
};

/**
 * ElevenLabs API client class
 */
class ElevenLabsClient {
  constructor(apiKey, voiceId = null) {
    this.apiKey = apiKey;
    this.voiceId = voiceId || process.env.NEXT_PUBLIC_ELEVENLABS_VOICE_ID;
    this.baseURL = ELEVENLABS_BASE_URL;
    
    // Configure axios instance
    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'xi-api-key': this.apiKey,
        'Content-Type': 'application/json'
      },
      timeout: 30000 // 30 second timeout
    });
  }

  /**
   * Convert text to speech using ElevenLabs API
   * @param {string} text - Text to convert to speech
   * @param {Object} options - Voice synthesis options
   * @returns {Promise<ArrayBuffer>} Audio data as ArrayBuffer
   */
  async textToSpeech(text, options = {}) {
    if (!text || typeof text !== 'string') {
      throw new Error('Text is required and must be a string');
    }

    if (!this.voiceId) {
      throw new Error('Voice ID is required');
    }

    if (!this.apiKey) {
      throw new Error('ElevenLabs API key is required');
    }

    const voiceSettings = {
      ...DEFAULT_VOICE_SETTINGS,
      ...options.voiceSettings
    };

    const requestData = {
      text: text.trim(),
      model_id: options.modelId || 'eleven_monolingual_v1',
      voice_settings: voiceSettings
    };

    try {
      const response = await this.client.post(
        `/text-to-speech/${this.voiceId}`,
        requestData,
        {
          responseType: 'arraybuffer',
          headers: {
            'Accept': 'audio/mpeg'
          }
        }
      );

      return response.data;
    } catch (error) {
      if (error.response) {
        const errorMessage = error.response.status === 401 
          ? 'Invalid ElevenLabs API key'
          : error.response.status === 422
          ? 'Invalid voice ID or request parameters'
          : `ElevenLabs API error: ${error.response.status}`;
        
        throw new Error(errorMessage);
      } else if (error.request) {
        throw new Error('Network error: Unable to reach ElevenLabs API');
      } else {
        throw new Error(`Request setup error: ${error.message}`);
      }
    }
  }

  /**
   * Get available voices from ElevenLabs
   * @returns {Promise<Array>} List of available voices
   */
  async getVoices() {
    try {
      const response = await this.client.get('/voices');
      return response.data.voices || [];
    } catch (error) {
      console.error('Error fetching voices:', error);
      throw new Error('Failed to fetch available voices');
    }
  }

  /**
   * Get voice details by ID
   * @param {string} voiceId - Voice ID to get details for
   * @returns {Promise<Object>} Voice details
   */
  async getVoiceDetails(voiceId = null) {
    const targetVoiceId = voiceId || this.voiceId;
    
    if (!targetVoiceId) {
      throw new Error('Voice ID is required');
    }

    try {
      const response = await this.client.get(`/voices/${targetVoiceId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching voice details:', error);
      throw new Error('Failed to fetch voice details');
    }
  }

  /**
   * Validate API key and voice ID
   * @returns {Promise<boolean>} True if valid, throws error if invalid
   */
  async validateCredentials() {
    try {
      await this.getVoiceDetails();
      return true;
    } catch (error) {
      throw new Error(`Credential validation failed: ${error.message}`);
    }
  }
}

/**
 * Create ElevenLabs client instance
 * @param {string} apiKey - ElevenLabs API key
 * @param {string} voiceId - Voice ID to use
 * @returns {ElevenLabsClient} Client instance
 */
export function createElevenLabsClient(apiKey, voiceId) {
  return new ElevenLabsClient(apiKey, voiceId);
}

/**
 * Utility function to convert ArrayBuffer to base64
 * @param {ArrayBuffer} buffer - Audio data buffer
 * @returns {string} Base64 encoded audio data
 */
export function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Create audio blob from ArrayBuffer
 * @param {ArrayBuffer} buffer - Audio data buffer
 * @param {string} mimeType - MIME type for audio
 * @returns {Blob} Audio blob
 */
export function createAudioBlob(buffer, mimeType = 'audio/mpeg') {
  return new Blob([buffer], { type: mimeType });
}

/**
 * Create object URL from audio buffer for playback
 * @param {ArrayBuffer} buffer - Audio data buffer
 * @returns {string} Object URL for audio playback
 */
export function createAudioURL(buffer) {
  const blob = createAudioBlob(buffer);
  return URL.createObjectURL(blob);
}

export default ElevenLabsClient;