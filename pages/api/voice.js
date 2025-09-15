/**
 * Voice API Route - ElevenLabs Text-to-Speech Integration
 * Handles text-to-speech conversion requests
 */

import { createElevenLabsClient, createAudioURL } from '../../lib/elevenlabs';

// Cache for storing generated audio files
const audioCache = new Map();
const CACHE_DURATION = 1000 * 60 * 60; // 1 hour cache duration

/**
 * Generate cache key for text and voice settings
 * @param {string} text - Text to convert
 * @param {Object} settings - Voice settings
 * @returns {string} Cache key
 */
function generateCacheKey(text, settings) {
  const settingsStr = JSON.stringify(settings);
  return `${text}_${settingsStr}`.replace(/\s+/g, '_').toLowerCase();
}

/**
 * Clean expired cache entries
 */
function cleanExpiredCache() {
  const now = Date.now();
  for (const [key, entry] of audioCache.entries()) {
    if (now - entry.timestamp > CACHE_DURATION) {
      // Revoke object URL to free memory
      if (entry.audioUrl) {
        URL.revokeObjectURL(entry.audioUrl);
      }
      audioCache.delete(key);
    }
  }
}

/**
 * Validate request parameters
 * @param {Object} body - Request body
 * @returns {Object} Validation result
 */
function validateRequest(body) {
  const { text, voiceSettings = {}, modelId } = body;

  if (!text || typeof text !== 'string') {
    return { valid: false, error: 'Text is required and must be a string' };
  }

  if (text.length > 5000) {
    return { valid: false, error: 'Text must be less than 5000 characters' };
  }

  if (voiceSettings && typeof voiceSettings !== 'object') {
    return { valid: false, error: 'Voice settings must be an object' };
  }

  return { valid: true };
}

/**
 * Main API handler for voice synthesis
 */
export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ 
      error: 'Method not allowed',
      message: 'Only POST requests are supported'
    });
  }

  try {
    // Validate request body
    const validation = validateRequest(req.body);
    if (!validation.valid) {
      return res.status(400).json({ 
        error: 'Invalid request',
        message: validation.error
      });
    }

    const { text, voiceSettings = {}, modelId, useCache = true } = req.body;

    // Check environment variables
    const apiKey = process.env.NEXT_PUBLIC_ELEVENLABS_API_KEY;
    const voiceId = process.env.NEXT_PUBLIC_ELEVENLABS_VOICE_ID;

    console.log('ElevenLabs Debug - API Key length:', apiKey?.length);
    console.log('ElevenLabs Debug - API Key prefix:', apiKey?.substring(0, 8));
    console.log('ElevenLabs Debug - Voice ID:', voiceId);

    if (!apiKey || apiKey === 'your_elevenlabs_api_key_here') {
      return res.status(500).json({ 
        error: 'Configuration error',
        message: 'ElevenLabs API key not configured. Please set NEXT_PUBLIC_ELEVENLABS_API_KEY in your .env file.'
      });
    }

    if (!voiceId) {
      return res.status(500).json({ 
        error: 'Configuration error',
        message: 'ElevenLabs Voice ID not configured'
      });
    }

    // Clean expired cache entries periodically
    cleanExpiredCache();

    // Check cache if enabled
    const cacheKey = generateCacheKey(text, { voiceSettings, modelId });
    if (useCache && audioCache.has(cacheKey)) {
      const cachedEntry = audioCache.get(cacheKey);
      console.log('Serving cached audio for text:', text.substring(0, 50) + '...');
      
      return res.status(200).json({
        success: true,
        audioUrl: cachedEntry.audioUrl,
        duration: cachedEntry.duration,
        cached: true,
        timestamp: new Date().toISOString()
      });
    }

    // Create ElevenLabs client
    const client = createElevenLabsClient(apiKey, voiceId);

    // Generate speech
    console.log('Generating speech for text:', text.substring(0, 50) + '...');
    const audioBuffer = await client.textToSpeech(text, {
      voiceSettings,
      modelId
    });

    // Convert ArrayBuffer to base64 for better compatibility
    const base64Audio = Buffer.from(audioBuffer).toString('base64');
    const audioUrl = `data:audio/mpeg;base64,${base64Audio}`;
    
    // Estimate duration (rough calculation: ~150 words per minute)
    const wordCount = text.split(/\s+/).length;
    const estimatedDuration = Math.max(1, Math.round((wordCount / 150) * 60));

    // Cache the result if caching is enabled
    if (useCache) {
      audioCache.set(cacheKey, {
        audioUrl,
        duration: estimatedDuration,
        timestamp: Date.now()
      });
    }

    // Return success response
    return res.status(200).json({
      success: true,
      audioUrl,
      duration: estimatedDuration,
      cached: false,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Voice synthesis error:', error);

    // Handle specific error types
    if (error.message.includes('Invalid ElevenLabs API key')) {
      return res.status(401).json({
        error: 'Authentication failed',
        message: 'Invalid ElevenLabs API key'
      });
    }

    if (error.message.includes('Invalid voice ID')) {
      return res.status(400).json({
        error: 'Invalid configuration',
        message: 'Invalid voice ID specified'
      });
    }

    if (error.message.includes('Network error')) {
      return res.status(503).json({
        error: 'Service unavailable',
        message: 'Unable to reach ElevenLabs API. Please try again later.'
      });
    }

    // Generic error response
    return res.status(500).json({
      error: 'Voice synthesis failed',
      message: 'An error occurred while generating speech. Please try again.'
    });
  }
}

/**
 * API route configuration
 */
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '1mb',
    },
    responseLimit: '10mb', // Allow larger responses for audio data
  },
};