/**
 * Simple Avatar Test Page
 * Basic test without complex dynamic imports
 */

import { useState } from 'react';
import Head from 'next/head';
import { useChatStore } from '../lib/chatStore';

export default function TestSimpleAvatar() {
  const { avatarState, updateAvatarState } = useChatStore();

  const setAvatarState = (animation, emotion = 'neutral', isSpeaking = false, isListening = false) => {
    updateAvatarState({
      animation,
      emotion,
      isSpeaking,
      isListening
    });
  };

  return (
    <>
      <Head>
        <title>Simple Avatar Test - R3F AI Chatbot</title>
        <meta name="description" content="Simple avatar state test" />
      </Head>

      <div className="min-h-screen bg-gray-900 p-8">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold text-white mb-8">Simple Avatar Test</h1>
          
          {/* Current State Display */}
          <div className="bg-black/20 backdrop-blur-sm rounded-lg p-6 mb-6 border border-white/10">
            <h2 className="text-xl font-semibold text-white mb-4">Current Avatar State</h2>
            <div className="grid grid-cols-2 gap-4 text-white">
              <div>
                <span className="text-white/60">Animation:</span>
                <span className="ml-2 font-mono text-blue-400">{avatarState.animation}</span>
              </div>
              <div>
                <span className="text-white/60">Emotion:</span>
                <span className="ml-2 font-mono text-green-400">{avatarState.emotion}</span>
              </div>
              <div>
                <span className="text-white/60">Speaking:</span>
                <span className="ml-2 font-mono text-yellow-400">{avatarState.isSpeaking ? 'Yes' : 'No'}</span>
              </div>
              <div>
                <span className="text-white/60">Listening:</span>
                <span className="ml-2 font-mono text-purple-400">{avatarState.isListening ? 'Yes' : 'No'}</span>
              </div>
            </div>
          </div>

          {/* Expected Model Path */}
          <div className="bg-black/20 backdrop-blur-sm rounded-lg p-6 mb-6 border border-white/10">
            <h2 className="text-xl font-semibold text-white mb-4">Expected Model Path</h2>
            <div className="font-mono text-sm bg-gray-800 p-3 rounded text-green-400">
              {avatarState.animation === 'thinking' ? '/models/avatars/avatar_thinking.glb' :
               avatarState.animation === 'speaking' ? '/models/avatars/avatar_talking.glb' :
               '/models/avatars/avatar.glb'}
            </div>
          </div>

          {/* Animation Test Controls */}
          <div className="bg-black/20 backdrop-blur-sm rounded-lg p-6 mb-6 border border-white/10">
            <h2 className="text-xl font-semibold text-white mb-4">Test Avatar States</h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setAvatarState('idle', 'neutral')}
                className={`px-4 py-3 rounded-lg transition-colors ${
                  avatarState.animation === 'idle' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-600 hover:bg-gray-500 text-white'
                }`}
              >
                🧘 Idle State
              </button>
              
              <button
                onClick={() => setAvatarState('thinking', 'thinking', false, false)}
                className={`px-4 py-3 rounded-lg transition-colors ${
                  avatarState.animation === 'thinking' 
                    ? 'bg-purple-600 text-white' 
                    : 'bg-gray-600 hover:bg-gray-500 text-white'
                }`}
              >
                🤔 Thinking State
              </button>
              
              <button
                onClick={() => setAvatarState('speaking', 'happy', true, false)}
                className={`px-4 py-3 rounded-lg transition-colors ${
                  avatarState.animation === 'speaking' 
                    ? 'bg-green-600 text-white' 
                    : 'bg-gray-600 hover:bg-gray-500 text-white'
                }`}
              >
                🗣️ Speaking State
              </button>
              
              <button
                onClick={() => setAvatarState('thinking', 'thinking', false, true)}
                className={`px-4 py-3 rounded-lg transition-colors ${
                  avatarState.isListening 
                    ? 'bg-red-600 text-white' 
                    : 'bg-gray-600 hover:bg-gray-500 text-white'
                }`}
              >
                👂 Listening State
              </button>
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-black/20 backdrop-blur-sm rounded-lg p-6 border border-white/10">
            <h2 className="text-xl font-semibold text-white mb-4">Instructions</h2>
            <div className="text-white/80 space-y-2">
              <p>• Click the buttons above to test different avatar states</p>
              <p>• Watch the "Expected Model Path" to see which model should load</p>
              <p>• Check the browser console for model loading messages</p>
              <p>• This page tests the state management without 3D rendering</p>
            </div>
            
            <div className="mt-4 p-3 bg-blue-900/30 rounded border border-blue-500/30">
              <p className="text-blue-200 text-sm">
                <strong>Next Step:</strong> If states change correctly here, the issue is with 3D model loading, not state management.
              </p>
            </div>
          </div>

          {/* Navigation */}
          <div className="mt-8 flex gap-4">
            <a 
              href="/test-avatar-models" 
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded transition-colors"
            >
              Test Model Loading
            </a>
            <a 
              href="/test-audio-conversation" 
              className="px-4 py-2 bg-green-600 hover:bg-green-500 text-white rounded transition-colors"
            >
              Test Full System
            </a>
          </div>
        </div>
      </div>
    </>
  );
}