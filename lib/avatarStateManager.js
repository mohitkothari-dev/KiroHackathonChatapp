/**
 * Avatar State Manager
 * Handles avatar model switching and state transitions
 */

import { useEffect, useState, useRef } from 'react';

export const AVATAR_STATES = {
  IDLE: 'idle',
  SPEAKING: 'speaking', 
  THINKING: 'thinking',
  LISTENING: 'listening'
};

export const AVATAR_MODELS = {
  [AVATAR_STATES.IDLE]: '/models/avatars/avatar.glb',
  [AVATAR_STATES.SPEAKING]: '/models/avatars/avatar.glb', // Use same model for now
  [AVATAR_STATES.THINKING]: '/models/avatars/avatar.glb', // Use same model for now
  [AVATAR_STATES.LISTENING]: '/models/avatars/avatar.glb', // Use same model for now
};

/**
 * Hook to manage avatar state and model transitions
 */
export const useAvatarState = (isSpeaking, isListening, emotion = 'neutral') => {
  const [currentState, setCurrentState] = useState(AVATAR_STATES.IDLE);
  const [previousState, setPreviousState] = useState(AVATAR_STATES.IDLE);
  const transitionTimeoutRef = useRef(null);

  // Determine avatar state based on props
  useEffect(() => {
    let newState = AVATAR_STATES.IDLE;

    if (isSpeaking) {
      newState = AVATAR_STATES.SPEAKING;
    } else if (isListening) {
      newState = AVATAR_STATES.LISTENING;
    } else if (emotion === 'thinking') {
      newState = AVATAR_STATES.THINKING;
    }

    // Only update if state actually changed
    if (newState !== currentState) {
      setPreviousState(currentState);
      
      // Clear any existing transition timeout
      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current);
      }

      // Add a small delay for smooth transitions
      transitionTimeoutRef.current = setTimeout(() => {
        setCurrentState(newState);
      }, 100);
    }

    return () => {
      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current);
      }
    };
  }, [isSpeaking, isListening, emotion, currentState]);

  const getCurrentModelPath = () => {
    return AVATAR_MODELS[currentState] || AVATAR_MODELS[AVATAR_STATES.IDLE];
  };

  const getStateInfo = () => ({
    current: currentState,
    previous: previousState,
    modelPath: getCurrentModelPath(),
    isTransitioning: currentState !== previousState,
  });

  return {
    currentState,
    previousState,
    modelPath: getCurrentModelPath(),
    stateInfo: getStateInfo(),
  };
};

/**
 * Preload all avatar models
 */
export const preloadAvatarModels = () => {
  if (typeof window !== 'undefined') {
    // Only preload in browser environment
    Object.values(AVATAR_MODELS).forEach(modelPath => {
      // This will be handled by useGLTF.preload in the component
      console.log(`Preloading avatar model: ${modelPath}`);
    });
  }
};

export default {
  AVATAR_STATES,
  AVATAR_MODELS,
  useAvatarState,
  preloadAvatarModels,
};