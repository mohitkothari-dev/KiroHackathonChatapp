/**
 * Test page for 3D Scene components
 * This page allows manual testing of the 3D scene functionality
 */

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { useChatStore } from '../lib/chatStore';

// Dynamically import Scene to avoid SSR issues
const Scene = dynamic(() => import('../components/3d/Scene'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-screen flex items-center justify-center bg-gray-100">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading 3D Scene...</p>
      </div>
    </div>
  )
});

export default function Test3D() {
  const { avatarState, updateAvatarState } = useChatStore();
  const [theme, setTheme] = useState('classroom');
  const [lighting, setLighting] = useState('day');

  const handleAvatarClick = () => {
    console.log('Avatar clicked!');
    updateAvatarState({
      emotion: avatarState.emotion === 'happy' ? 'neutral' : 'happy'
    });
  };

  const toggleSpeaking = () => {
    updateAvatarState({
      isSpeaking: !avatarState.isSpeaking
    });
  };

  const toggleListening = () => {
    updateAvatarState({
      isListening: !avatarState.isListening
    });
  };

  return (
    <div className="w-full h-screen flex">
      {/* 3D Scene */}
      <div className="flex-1 relative">
        <Scene 
          chatState={{ 
            avatarState,
            currentMessage: avatarState.isSpeaking ? 'Hello! I am speaking right now.' : '',
            theme,
            lighting
          }}
          onAvatarClick={handleAvatarClick}
          className="w-full h-full"
        />
        
        {/* Overlay controls */}
        <div className="absolute top-4 left-4 bg-white bg-opacity-90 rounded-lg p-4 shadow-lg">
          <h3 className="text-lg font-semibold mb-3">3D Scene Test</h3>
          
          <div className="space-y-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Theme
              </label>
              <select 
                value={theme} 
                onChange={(e) => setTheme(e.target.value)}
                className="w-full px-3 py-1 border border-gray-300 rounded-md text-sm"
              >
                <option value="classroom">Classroom</option>
                {/* Add more themes when available */}
                {/* <option value="studio">Studio</option> */}
                {/* <option value="nature">Nature</option> */}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Lighting
              </label>
              <select 
                value={lighting} 
                onChange={(e) => setLighting(e.target.value)}
                className="w-full px-3 py-1 border border-gray-300 rounded-md text-sm"
              >
                <option value="day">Day</option>
                <option value="night">Night</option>
                <option value="ambient">Ambient</option>
              </select>
            </div>
          </div>
          
          <div className="mt-4 space-y-2">
            <button
              onClick={toggleSpeaking}
              className={`w-full px-3 py-2 rounded-md text-sm font-medium ${
                avatarState.isSpeaking 
                  ? 'bg-red-600 text-white' 
                  : 'bg-green-600 text-white'
              }`}
            >
              {avatarState.isSpeaking ? 'Stop Speaking' : 'Start Speaking'}
            </button>
            
            <button
              onClick={toggleListening}
              className={`w-full px-3 py-2 rounded-md text-sm font-medium ${
                avatarState.isListening 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-600 text-white'
              }`}
            >
              {avatarState.isListening ? 'Stop Listening' : 'Start Listening'}
            </button>
          </div>
          
          <div className="mt-4 text-xs text-gray-600">
            <p>Avatar State:</p>
            <ul className="list-disc list-inside">
              <li>Speaking: {avatarState.isSpeaking ? 'Yes' : 'No'}</li>
              <li>Listening: {avatarState.isListening ? 'Yes' : 'No'}</li>
              <li>Emotion: {avatarState.emotion || 'neutral'}</li>
            </ul>
          </div>
        </div>
      </div>
      
      {/* Info Panel */}
      <div className="w-80 bg-gray-50 p-6 overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">3D Scene Foundation Test</h2>
        
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-gray-800 mb-2">Features Implemented:</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>✅ React Three Fiber Canvas setup</li>
              <li>✅ Performance optimization</li>
              <li>✅ Responsive camera controls</li>
              <li>✅ Classroom environment loaded</li>
              <li>✅ 3 Avatar models (idle/talking/thinking)</li>
              <li>✅ Dynamic model switching</li>
              <li>✅ Viseme lip-sync support</li>
              <li>✅ Error boundaries & WebGL fallback</li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-gray-800 mb-2">Controls:</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Mouse: Rotate camera</li>
              <li>• Scroll: Zoom in/out</li>
              <li>• Use controls to test avatar states</li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-gray-800 mb-2">Next Steps:</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Add more environment models</li>
              <li>• Enhance avatar animations</li>
              <li>• Add particle effects</li>
              <li>• Integrate with ElevenLabs audio</li>
              <li>• Add more avatar expressions</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}