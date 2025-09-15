/**
 * Audio Status Component
 * Shows current audio conversation status, loading states, and progress
 */

"use client";

import { useState, useEffect } from 'react';
import { getFallbackAudioManager } from '../../lib/audioFallback';
import { useAudioState, useAvatarState, useVoiceState } from '../../lib/chatStore';

const AudioStatus = ({ className = '' }) => {
  const audioState = useAudioState();
  const avatarState = useAvatarState();
  const voiceState = useVoiceState();
  const [audioManager] = useState(() => getFallbackAudioManager());
  const [progress, setProgress] = useState({ currentTime: 0, duration: 0, progress: 0 });
  const [loadingState, setLoadingState] = useState({ isLoading: false, canPlay: false, buffered: 0 });
  const [isPlaying, setIsPlaying] = useState(false);

  // Update progress and loading state
  useEffect(() => {
    const updateStatus = () => {
      setProgress(audioManager.getCurrentProgress());
      setIsPlaying(audioManager.getIsPlaying());
      // Fallback audio manager doesn't have loading state
      setLoadingState({ isLoading: false, canPlay: true, buffered: 1 });
    };

    // Update status periodically
    const interval = setInterval(updateStatus, 100);
    updateStatus(); // Initial update

    return () => {
      clearInterval(interval);
    };
  }, [audioManager]);

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Show status if there's any audio activity or voice interaction
  const hasActivity = isPlaying || 
                     audioState.queue.length > 0 || 
                     loadingState.isLoading || 
                     voiceState.isRecording || 
                     voiceState.isProcessing ||
                     avatarState.isSpeaking ||
                     avatarState.isListening;

  if (!hasActivity) {
    return null; // Don't show when nothing is happening
  }

  return (
    <div className={`flex items-center gap-3 p-2 bg-black/20 backdrop-blur-sm rounded-lg text-white text-sm ${className}`}>
      {/* Status Icon */}
      <div className="flex items-center">
        {loadingState.isLoading ? (
          <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
        ) : isPlaying ? (
          <div className="flex gap-0.5">
            <div className="w-1 h-4 bg-green-400 rounded animate-pulse" style={{ animationDelay: '0ms' }} />
            <div className="w-1 h-4 bg-green-400 rounded animate-pulse" style={{ animationDelay: '150ms' }} />
            <div className="w-1 h-4 bg-green-400 rounded animate-pulse" style={{ animationDelay: '300ms' }} />
          </div>
        ) : (
          <div className="w-4 h-4 bg-gray-400 rounded-full" />
        )}
      </div>

      {/* Status Text */}
      <div className="flex items-center gap-2">
        {voiceState.isRecording && (
          <span className="text-red-400">🎤 Listening...</span>
        )}
        {voiceState.isProcessing && (
          <span className="text-yellow-400">🤔 Processing...</span>
        )}
        {loadingState.isLoading && !voiceState.isProcessing && (
          <span className="text-blue-400">🔄 Loading audio...</span>
        )}
        {isPlaying && !loadingState.isLoading && (
          <span className="text-green-400">🔊 AI Speaking</span>
        )}
        {!isPlaying && !loadingState.isLoading && !voiceState.isRecording && !voiceState.isProcessing && audioState.queue.length > 0 && (
          <span className="text-yellow-400">⏳ Queued</span>
        )}
        {avatarState.animation === 'thinking' && !voiceState.isRecording && !isPlaying && (
          <span className="text-purple-400">💭 Thinking...</span>
        )}
      </div>

      {/* Progress Bar */}
      {(isPlaying || loadingState.isLoading) && progress.duration > 0 && (
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className="text-xs text-white/70 whitespace-nowrap">
            {formatTime(progress.currentTime)}
          </span>
          
          <div className="flex-1 h-2 bg-white/20 rounded-full overflow-hidden">
            {/* Buffered progress */}
            <div 
              className="h-full bg-white/30 transition-all duration-300"
              style={{ width: `${loadingState.buffered * 100}%` }}
            />
            {/* Playback progress */}
            <div 
              className="h-full bg-blue-400 transition-all duration-100 -mt-2"
              style={{ width: `${progress.progress * 100}%` }}
            />
          </div>
          
          <span className="text-xs text-white/70 whitespace-nowrap">
            {formatTime(progress.duration)}
          </span>
        </div>
      )}

      {/* Queue Info */}
      {audioState.queue.length > 0 && (
        <div className="flex items-center gap-1 text-xs text-white/70">
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h6a1 1 0 110 2H4a1 1 0 01-1-1zM3 16a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" />
          </svg>
          <span>+{audioState.queue.length}</span>
        </div>
      )}

      {/* Error Indicator */}
      {audioState.error && (
        <div className="flex items-center gap-1 text-red-400" title={audioState.error}>
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <span className="text-xs">Error</span>
        </div>
      )}
    </div>
  );
};

export default AudioStatus;