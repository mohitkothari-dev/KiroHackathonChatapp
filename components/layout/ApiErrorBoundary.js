/**
 * API Error Boundary
 * Specialized error boundary for API-related errors
 * Provides specific fallbacks for different API failures
 */

'use client';

import React from 'react';
import ErrorBoundary from './ErrorBoundary';

const ApiErrorFallback = ({ error, retry }) => {
  const getErrorType = (error) => {
    if (error?.message?.includes('API key') || error?.message?.includes('401')) {
      return 'auth';
    }
    if (error?.message?.includes('network') || error?.message?.includes('fetch')) {
      return 'network';
    }
    if (error?.message?.includes('rate limit') || error?.message?.includes('429')) {
      return 'rateLimit';
    }
    return 'unknown';
  };

  const errorType = getErrorType(error);

  const errorMessages = {
    auth: {
      title: 'Authentication Error',
      message: 'There\'s an issue with your API keys. Please check your configuration.',
      icon: (
        <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 0h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      ),
    },
    network: {
      title: 'Connection Error',
      message: 'Unable to connect to the AI services. Please check your internet connection.',
      icon: (
        <svg className="h-6 w-6 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
        </svg>
      ),
    },
    rateLimit: {
      title: 'Rate Limit Exceeded',
      message: 'Too many requests. Please wait a moment before trying again.',
      icon: (
        <svg className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    unknown: {
      title: 'Service Error',
      message: 'An unexpected error occurred with the AI services.',
      icon: (
        <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      ),
    },
  };

  const errorInfo = errorMessages[errorType];

  return (
    <div className="w-full max-w-md mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center mb-4">
        <div className="flex-shrink-0">
          {errorInfo.icon}
        </div>
        <div className="ml-3">
          <h3 className="text-lg font-medium text-gray-900">
            {errorInfo.title}
          </h3>
        </div>
      </div>
      
      <div className="mb-4">
        <p className="text-sm text-gray-600">
          {errorInfo.message}
        </p>
      </div>

      {errorType === 'auth' && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 mb-4">
          <div className="text-xs text-yellow-800">
            <p className="font-medium mb-1">To fix authentication issues:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Check your .env.local file has valid API keys</li>
              <li>Verify NEXT_PUBLIC_GEMINI_API_KEY is set</li>
              <li>Verify NEXT_PUBLIC_ELEVENLABS_API_KEY is set</li>
              <li>Restart the development server after changes</li>
            </ul>
          </div>
        </div>
      )}

      {errorType === 'network' && (
        <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-4">
          <div className="text-xs text-blue-800">
            <p className="font-medium mb-1">Network troubleshooting:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Check your internet connection</li>
              <li>Try refreshing the page</li>
              <li>Disable VPN or proxy if enabled</li>
              <li>Check if the AI services are operational</li>
            </ul>
          </div>
        </div>
      )}

      <div className="flex space-x-3">
        <button
          onClick={retry}
          className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          {errorType === 'rateLimit' ? 'Try Again Later' : 'Retry'}
        </button>
        {errorType === 'auth' && (
          <button
            onClick={() => window.open('/api/config-check', '_blank')}
            className="flex-1 bg-gray-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
          >
            Check Config
          </button>
        )}
      </div>
    </div>
  );
};

const ApiErrorBoundary = ({ children, onError }) => {
  return (
    <ErrorBoundary 
      fallback={(error, retry) => {
        // Call onError callback if provided
        if (onError) {
          onError(error);
        }
        return <ApiErrorFallback error={error} retry={retry} />;
      }}
      message="There was an issue connecting to the AI services."
    >
      {children}
    </ErrorBoundary>
  );
};

export default ApiErrorBoundary;