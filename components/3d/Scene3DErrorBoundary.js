/**
 * 3D Scene Error Boundary
 * Specialized error boundary for 3D rendering components
 * Provides fallback to 2D interface when WebGL fails
 */

'use client';

import React from "react";
import ErrorBoundary from "../layout/ErrorBoundary";

const Scene3DFallback = ({ error, retry }) => {
  const isWebGLError =
    error?.message?.includes("WebGL") ||
    error?.message?.includes("canvas") ||
    error?.name === "WebGLContextLostEvent";

  return (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6 mx-4">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-yellow-100 mb-4">
            <svg
              className="h-6 w-6 text-yellow-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>

          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {isWebGLError ? "3D Graphics Unavailable" : "3D Scene Error"}
          </h3>

          <p className="text-sm text-gray-600 mb-4">
            {isWebGLError
              ? "Your browser or device doesn't support 3D graphics. You can still use the chat interface below."
              : "There was an issue loading the 3D scene. The chat interface is still available."}
          </p>

          {isWebGLError && (
            <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-4">
              <div className="text-xs text-blue-800">
                <p className="font-medium mb-1">To enable 3D graphics:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Update your browser to the latest version</li>
                  <li>Enable hardware acceleration in browser settings</li>
                  <li>Try using Chrome, Firefox, or Safari</li>
                </ul>
              </div>
            </div>
          )}

          <div className="flex space-x-3">
            <button
              onClick={retry}
              className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const Scene3DErrorBoundary = ({ children, onError }) => {
  return (
    <ErrorBoundary
      fallback={(error, retry) => {
        // Call onError callback if provided
        if (onError) {
          onError(error);
        }
        return <Scene3DFallback error={error} retry={retry} />;
      }}
      message="The 3D scene encountered an error, but you can still use the chat interface."
    >
      {children}
    </ErrorBoundary>
  );
};

export default Scene3DErrorBoundary;
