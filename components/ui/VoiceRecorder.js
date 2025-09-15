import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useChatStore, useVoiceState, useAvatarState } from '../../lib/chatStore';

/**
 * VoiceRecorder Component
 * Handles voice input using browser Speech Recognition API
 * Provides visual feedback and real-time transcription
 */
const VoiceRecorder = ({ 
  onTranscription, 
  className = '',
  disabled = false,
  showTranscription = true,
  autoSend = false 
}) => {
  // State management
  const [isSupported, setIsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [interimTranscription, setInterimTranscription] = useState('');
  const [error, setError] = useState(null);
  const [audioLevel, setAudioLevel] = useState(0);
  const [confidence, setConfidence] = useState(0);

  // Refs
  const recognitionRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const microphoneRef = useRef(null);
  const animationFrameRef = useRef(null);
  const timeoutRef = useRef(null);

  // Store state
  const voiceState = useVoiceState();
  const avatarState = useAvatarState();
  const { 
    startRecording, 
    stopRecording, 
    setVoiceProcessing, 
    setTranscription: setStoreTranscription,
    setVoiceError,
    clearVoiceError,
    updateAvatarState,
    sendMessage
  } = useChatStore();

  // Configuration
  const RECOGNITION_CONFIG = {
    continuous: true,
    interimResults: true,
    maxAlternatives: 1,
    lang: 'en-US'
  };

  const AUDIO_CONFIG = {
    sampleRate: 44100,
    channelCount: 1,
    echoCancellation: true,
    noiseSuppression: true,
    autoGainControl: true
  };

  const SILENCE_TIMEOUT = 3000; // 3 seconds of silence before auto-stop
  const MAX_RECORDING_TIME = 60000; // 1 minute max recording

  /**
   * Check browser support for Speech Recognition
   */
  const checkSupport = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const supported = !!SpeechRecognition && !!navigator.mediaDevices?.getUserMedia;
    setIsSupported(supported);
    return supported;
  }, []);

  /**
   * Initialize Speech Recognition
   */
  const initializeRecognition = useCallback(() => {
    if (!isSupported) return null;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    // Configure recognition
    Object.assign(recognition, RECOGNITION_CONFIG);

    // Event handlers
    recognition.onstart = () => {
      console.log('Speech recognition started');
      setIsListening(true);
      setError(null);
      clearVoiceError();
      startRecording();
      updateAvatarState({
        isListening: true,
        isSpeaking: false,
        animation: 'thinking', // Use thinking animation while listening
        emotion: 'thinking'
      });
    };

    recognition.onresult = (event) => {
      let finalTranscript = '';
      let interimTranscript = '';
      let maxConfidence = 0;

      // Process all results
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const transcript = result[0].transcript;
        const confidence = result[0].confidence || 0;

        if (result.isFinal) {
          finalTranscript += transcript;
          maxConfidence = Math.max(maxConfidence, confidence);
        } else {
          interimTranscript += transcript;
        }
      }

      // Update state
      if (finalTranscript) {
        setTranscription(prev => prev + finalTranscript);
        setStoreTranscription(transcription + finalTranscript);
        setConfidence(maxConfidence);
        
        // Reset silence timeout
        resetSilenceTimeout();
      }

      if (interimTranscript) {
        setInterimTranscription(interimTranscript);
      }

      // Call callback if provided
      if (onTranscription && finalTranscript) {
        onTranscription(finalTranscript);
      }
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      
      let errorMessage = 'Speech recognition error';
      switch (event.error) {
        case 'no-speech':
          errorMessage = 'No speech detected. Please try again.';
          break;
        case 'audio-capture':
          errorMessage = 'Microphone access denied or unavailable.';
          break;
        case 'not-allowed':
          errorMessage = 'Microphone permission denied.';
          break;
        case 'network':
          errorMessage = 'Network error during speech recognition.';
          break;
        case 'service-not-allowed':
          errorMessage = 'Speech recognition service not available.';
          break;
        default:
          errorMessage = `Speech recognition error: ${event.error}`;
      }

      setError(errorMessage);
      setVoiceError(errorMessage);
      handleStopRecording();
    };

    recognition.onend = () => {
      console.log('Speech recognition ended');
      handleStopRecording();
    };

    return recognition;
  }, [isSupported, onTranscription, transcription, startRecording, stopRecording, setStoreTranscription, setVoiceError, clearVoiceError, updateAvatarState]);

  /**
   * Initialize audio context for visual feedback
   */
  const initializeAudioContext = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: AUDIO_CONFIG 
      });

      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const analyser = audioContext.createAnalyser();
      const microphone = audioContext.createMediaStreamSource(stream);

      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.8;
      microphone.connect(analyser);

      audioContextRef.current = audioContext;
      analyserRef.current = analyser;
      microphoneRef.current = stream;

      // Start audio level monitoring
      monitorAudioLevel();

      return true;
    } catch (error) {
      console.error('Error initializing audio context:', error);
      setError('Microphone access denied or unavailable.');
      return false;
    }
  }, []);

  /**
   * Monitor audio levels for visual feedback
   */
  const monitorAudioLevel = useCallback(() => {
    if (!analyserRef.current) return;

    const analyser = analyserRef.current;
    const dataArray = new Uint8Array(analyser.frequencyBinCount);

    const updateLevel = () => {
      analyser.getByteFrequencyData(dataArray);
      
      // Calculate average audio level
      const average = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length;
      const normalizedLevel = Math.min(average / 128, 1); // Normalize to 0-1
      
      setAudioLevel(normalizedLevel);

      if (isListening) {
        animationFrameRef.current = requestAnimationFrame(updateLevel);
      }
    };

    updateLevel();
  }, [isListening]);

  /**
   * Reset silence timeout
   */
  const resetSilenceTimeout = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      console.log('Silence timeout reached, stopping recording');
      handleStopRecording();
    }, SILENCE_TIMEOUT);
  }, []);

  /**
   * Start voice recording
   */
  const handleStartRecording = useCallback(async () => {
    if (!isSupported || isListening || disabled) return;

    try {
      setIsProcessing(true);
      setError(null);
      setTranscription('');
      setInterimTranscription('');
      setConfidence(0);

      // Initialize audio context for visual feedback
      const audioInitialized = await initializeAudioContext();
      if (!audioInitialized) {
        setIsProcessing(false);
        return;
      }

      // Initialize and start recognition
      const recognition = initializeRecognition();
      if (!recognition) {
        setError('Speech recognition not available');
        setIsProcessing(false);
        return;
      }

      recognitionRef.current = recognition;
      recognition.start();

      // Set maximum recording time
      setTimeout(() => {
        if (isListening) {
          console.log('Maximum recording time reached');
          handleStopRecording();
        }
      }, MAX_RECORDING_TIME);

      setIsProcessing(false);
    } catch (error) {
      console.error('Error starting recording:', error);
      setError('Failed to start recording. Please check microphone permissions.');
      setIsProcessing(false);
    }
  }, [isSupported, isListening, disabled, initializeAudioContext, initializeRecognition]);

  /**
   * Stop voice recording
   */
  const handleStopRecording = useCallback(() => {
    if (!isListening) return;

    try {
      // Stop recognition
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }

      // Clean up audio context
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }

      if (microphoneRef.current) {
        microphoneRef.current.getTracks().forEach(track => track.stop());
        microphoneRef.current = null;
      }

      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }

      // Clear timeouts
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      // Update state
      setIsListening(false);
      setAudioLevel(0);
      setInterimTranscription('');
      stopRecording();

      // Auto-send if we have transcription (always auto-send for voice input)
      if (transcription.trim()) {
        // Keep thinking animation while processing
        updateAvatarState({
          isListening: false,
          animation: 'thinking',
          emotion: 'thinking'
        });
        handleSendTranscription();
      } else {
        // Reset to idle if no transcription
        updateAvatarState({
          isListening: false,
          animation: 'idle',
          emotion: 'neutral'
        });
      }
    } catch (error) {
      console.error('Error stopping recording:', error);
    }
  }, [isListening, transcription, autoSend, stopRecording, updateAvatarState]);

  /**
   * Send transcription as message with audio response
   */
  const handleSendTranscription = useCallback(async () => {
    if (!transcription.trim()) return;

    try {
      setIsProcessing(true);
      
      // Update avatar to thinking state while processing
      updateAvatarState({
        isListening: false,
        animation: 'thinking',
        emotion: 'thinking'
      });
      
      await sendMessage(transcription.trim());
      setTranscription('');
      setStoreTranscription('');
    } catch (error) {
      console.error('Error sending transcription:', error);
      setError('Failed to send message. Please try again.');
      
      // Reset avatar on error
      updateAvatarState({
        animation: 'idle',
        emotion: 'neutral'
      });
    } finally {
      setIsProcessing(false);
    }
  }, [transcription, sendMessage, setStoreTranscription, updateAvatarState]);

  /**
   * Clear transcription
   */
  const handleClearTranscription = useCallback(() => {
    setTranscription('');
    setInterimTranscription('');
    setStoreTranscription('');
    setError(null);
    clearVoiceError();
  }, [setStoreTranscription, clearVoiceError]);

  /**
   * Toggle recording state
   */
  const handleToggleRecording = useCallback(() => {
    if (isListening) {
      handleStopRecording();
    } else {
      handleStartRecording();
    }
  }, [isListening, handleStartRecording, handleStopRecording]);

  // Initialize support check on mount
  useEffect(() => {
    checkSupport();
  }, [checkSupport]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (isListening) {
        handleStopRecording();
      }
    };
  }, [isListening, handleStopRecording]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event) => {
      // Space bar to toggle recording (when not in input field)
      const isInputElement = event.target && (
        event.target.tagName === 'INPUT' ||
        event.target.tagName === 'TEXTAREA' ||
        event.target.contentEditable === 'true'
      );
      
      if (event.code === 'Space' && !isInputElement) {
        event.preventDefault();
        handleToggleRecording();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleToggleRecording]);

  // Don't render if not supported
  if (!isSupported) {
    return (
      <div className={`voice-recorder-unsupported ${className}`}>
        <div className="flex items-center space-x-2 text-white/60 text-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636" />
          </svg>
          <span>Voice input not supported in this browser</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`voice-recorder ${className}`}>
      {/* Main Recording Button */}
      <div className="flex items-center space-x-3">
        <button
          onClick={handleToggleRecording}
          disabled={disabled || isProcessing}
          className={`
            relative flex-shrink-0 p-3 rounded-full transition-all duration-200 
            ${isListening 
              ? 'bg-red-500/80 hover:bg-red-500 text-white animate-pulse' 
              : 'bg-white/10 hover:bg-white/20 text-white/80'
            }
            ${disabled || isProcessing ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            backdrop-blur-sm
          `}
          title={isListening ? 'Stop recording (Space)' : 'Start recording (Space)'}
        >
          {isProcessing ? (
            <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : isListening ? (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 6h12v12H6z" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          )}

          {/* Audio level indicator */}
          {isListening && (
            <div 
              className="absolute inset-0 rounded-full border-2 border-white/30"
              style={{
                transform: `scale(${1 + audioLevel * 0.3})`,
                opacity: 0.6 + audioLevel * 0.4
              }}
            />
          )}
        </button>

        {/* Recording status */}
        {isListening && (
          <div className="flex items-center space-x-2 text-white/80">
            <div className="flex space-x-1">
              <div className="w-1 h-4 bg-red-400 rounded animate-pulse" style={{ animationDelay: '0ms' }} />
              <div className="w-1 h-4 bg-red-400 rounded animate-pulse" style={{ animationDelay: '150ms' }} />
              <div className="w-1 h-4 bg-red-400 rounded animate-pulse" style={{ animationDelay: '300ms' }} />
            </div>
            <span className="text-sm">Listening...</span>
          </div>
        )}
      </div>

      {/* Transcription Display */}
      {showTranscription && (transcription || interimTranscription || error) && (
        <div className="mt-3 p-3 bg-black/20 backdrop-blur-sm rounded-lg border border-white/10">
          {error ? (
            <div className="flex items-start space-x-2 text-red-400">
              <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <p className="text-sm font-medium">Voice Input Error</p>
                <p className="text-xs text-red-300 mt-1">{error}</p>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {/* Final transcription */}
              {transcription && (
                <div className="text-white">
                  <p className="text-sm text-white/60 mb-1">Transcription:</p>
                  <p className="text-sm">{transcription}</p>
                  {confidence > 0 && (
                    <p className="text-xs text-white/50 mt-1">
                      Confidence: {Math.round(confidence * 100)}%
                    </p>
                  )}
                </div>
              )}

              {/* Interim transcription */}
              {interimTranscription && (
                <div className="text-white/60">
                  <p className="text-xs text-white/40 mb-1">Listening:</p>
                  <p className="text-sm italic">{interimTranscription}</p>
                </div>
              )}

              {/* Action buttons */}
              {transcription && !isListening && (
                <div className="flex items-center space-x-2 pt-2 border-t border-white/10">
                  <button
                    onClick={handleSendTranscription}
                    disabled={isProcessing}
                    className="px-3 py-1 bg-blue-500/80 hover:bg-blue-500 text-white text-sm rounded transition-colors disabled:opacity-50"
                  >
                    Send Message
                  </button>
                  <button
                    onClick={handleClearTranscription}
                    className="px-3 py-1 bg-white/10 hover:bg-white/20 text-white text-sm rounded transition-colors"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Help text */}
      {!isListening && !transcription && !error && (
        <div className="mt-2 text-xs text-white/50 text-center">
          Press Space or click the microphone to start voice input
        </div>
      )}
    </div>
  );
};

export default VoiceRecorder;