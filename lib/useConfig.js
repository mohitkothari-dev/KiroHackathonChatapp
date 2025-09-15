/**
 * Configuration Hook
 * React hook for accessing and validating configuration
 */

'use client';

import { useState, useEffect } from 'react';
import { config, validateConfig } from './config';
import { validateAllApiKeys } from './validation';

/**
 * Hook for accessing application configuration
 * @returns {Object} Configuration object and validation status
 */
export function useConfig() {
  const [configState, setConfigState] = useState({
    config,
    isValid: false,
    isLoading: true,
    errors: [],
    lastChecked: null,
  });

  useEffect(() => {
    const checkConfig = () => {
      try {
        const basicValidation = validateConfig();
        const apiValidation = validateAllApiKeys();
        
        setConfigState({
          config,
          isValid: basicValidation.isValid && apiValidation.isValid,
          isLoading: false,
          errors: [
            ...basicValidation.missing.map(key => ({ type: 'missing', key })),
            ...apiValidation.errors,
          ],
          lastChecked: new Date(),
          basicValidation,
          apiValidation,
        });
      } catch (error) {
        console.error('Config validation error:', error);
        setConfigState(prev => ({
          ...prev,
          isLoading: false,
          errors: [{ type: 'validation_error', message: error.message }],
        }));
      }
    };

    checkConfig();
  }, []);

  const revalidate = () => {
    setConfigState(prev => ({ ...prev, isLoading: true }));
    // Small delay to show loading state
    setTimeout(() => {
      const basicValidation = validateConfig();
      const apiValidation = validateAllApiKeys();
      
      setConfigState({
        config,
        isValid: basicValidation.isValid && apiValidation.isValid,
        isLoading: false,
        errors: [
          ...basicValidation.missing.map(key => ({ type: 'missing', key })),
          ...apiValidation.errors,
        ],
        lastChecked: new Date(),
        basicValidation,
        apiValidation,
      });
    }, 500);
  };

  return {
    ...configState,
    revalidate,
  };
}

/**
 * Hook for checking if specific features are available
 * @returns {Object} Feature availability status
 */
export function useFeatureAvailability() {
  const { config, isValid, apiValidation } = useConfig();

  return {
    chatAvailable: isValid && apiValidation?.results?.gemini?.isValid,
    voiceAvailable: isValid && apiValidation?.results?.elevenlabs?.isValid,
    speechRecognitionAvailable: typeof window !== 'undefined' && 
      ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window),
    webglAvailable: typeof window !== 'undefined' && 
      (() => {
        try {
          const canvas = document.createElement('canvas');
          return !!(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
        } catch (e) {
          return false;
        }
      })(),
  };
}

/**
 * Hook for managing configuration errors
 * @returns {Object} Error management utilities
 */
export function useConfigErrors() {
  const { errors, isValid } = useConfig();

  const getErrorsByType = (type) => {
    return errors.filter(error => error.type === type);
  };

  const hasErrorType = (type) => {
    return errors.some(error => error.type === type);
  };

  const getErrorMessage = (error) => {
    switch (error.type) {
      case 'missing':
        return `Environment variable ${error.key} is missing`;
      case 'validation_error':
        return error.message;
      default:
        return error.error || 'Unknown configuration error';
    }
  };

  return {
    errors,
    hasErrors: !isValid,
    getErrorsByType,
    hasErrorType,
    getErrorMessage,
    missingKeys: getErrorsByType('missing'),
    apiErrors: errors.filter(error => error.service),
  };
}