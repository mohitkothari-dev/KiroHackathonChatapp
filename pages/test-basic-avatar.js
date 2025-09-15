/**
 * Basic Avatar Test Page
 * Tests the simplified avatar component to ensure it works
 */

import Head from 'next/head';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { useChatStore } from '../lib/chatStore';

// Simple 3D scene component
const BasicScene = () => {
  const { Canvas } = require('@react-three/fiber');
  const { OrbitControls } = require('@react-three/drei');
  const Avatar = require('../components/3d/models/Avatar').default;
  
  return (
    <Canvas
      camera={{ position: [0, 2, 5], fov: 50 }}
      style={{ width: '100%', height: '100%' }}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      
      <OrbitControls 
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={2}
        maxDistance={10}
      />
      
      <Avatar
        position={[0, -1, 0]}
        scale={[1, 1, 1]}
        rotation={[0, 0, 0]}
      />
      
      {/* Ground plane for reference */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshBasicMaterial color="#333" />
      </mesh>
    </Canvas>
  );
};

// Dynamically import the scene to avoid SSR issues
const DynamicScene = dynamic(() => Promise.resolve(BasicScene), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-gray-800">
      <div className="text-white text-center">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p>Loading Basic Avatar...</p>
      </div>
    </div>
  )
});

export default function TestBasicAvatar() {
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
        <title>Basic Avatar Test - R3F AI Chatbot</title>
        <meta name="description" content="Test basic avatar functionality" />
      </Head>

      <div className="h-screen w-screen bg-gray-900 relative">
        {/* Controls Panel */}
        <div className="absolute top-4 left-4 z-10 bg-black/80 text-white p-4 rounded-lg space-y-4 max-w-sm">
          <h2 className="text-lg font-bold">Basic Avatar Test</h2>
          
          {/* Status */}
          <div className="text-sm">
            <div className="mb-2">
              <span className="text-white/60">Model:</span>
              <span className="ml-2 font-mono text-green-400">avatar.glb only</span>
            </div>
            <div className="mb-2">
              <span className="text-white/60">Animation:</span>
              <span className="ml-2 font-mono text-blue-400">{avatarState.animation}</span>
            </div>
            <div className="mb-2">
              <span className="text-white/60">Speaking:</span>
              <span className="ml-2 font-mono text-yellow-400">{avatarState.isSpeaking ? 'Yes' : 'No'}</span>
            </div>
          </div>

          {/* Test Controls */}
          <div>
            <h3 className="text-sm font-medium mb-2">Test Procedural Animations</h3>
            <div className="grid grid-cols-1 gap-2">
              <button
                onClick={() => setAvatarState('idle', 'neutral')}
                className={`px-3 py-2 text-sm rounded transition-colors ${
                  avatarState.animation === 'idle' 
                    ? 'bg-blue-600' : 'bg-gray-600 hover:bg-gray-500'
                }`}
              >
                🧘 Idle (Breathing)
              </button>
              <button
                onClick={() => setAvatarState('thinking', 'thinking')}
                className={`px-3 py-2 text-sm rounded transition-colors ${
                  avatarState.animation === 'thinking' 
                    ? 'bg-purple-600' : 'bg-gray-600 hover:bg-gray-500'
                }`}
              >
                🤔 Thinking (Head Movement)
              </button>
              <button
                onClick={() => setAvatarState('speaking', 'happy', true)}
                className={`px-3 py-2 text-sm rounded transition-colors ${
                  avatarState.animation === 'speaking' 
                    ? 'bg-green-600' : 'bg-gray-600 hover:bg-gray-500'
                }`}
              >
                🗣️ Speaking (Dynamic Movement)
              </button>
            </div>
          </div>

          {/* Instructions */}
          <div className="text-xs text-gray-300 border-t border-gray-600 pt-2">
            <p><strong>What to Look For:</strong></p>
            <ul className="mt-1 space-y-1">
              <li>• Avatar model loads and displays</li>
              <li>• Procedural animations work</li>
              <li>• Color indicator changes with state</li>
              <li>• Console shows state changes</li>
            </ul>
          </div>

          {/* Status Indicator */}
          <div className="border-t border-gray-600 pt-2">
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${
                avatarState.animation === 'idle' ? 'bg-blue-400' :
                avatarState.animation === 'thinking' ? 'bg-purple-400' :
                avatarState.animation === 'speaking' ? 'bg-green-400' :
                'bg-gray-400'
              }`}></div>
              <span className="text-sm">Current: {avatarState.animation}</span>
            </div>
          </div>
        </div>

        {/* 3D Scene */}
        <DynamicScene />

        {/* Bottom Info */}
        <div className="absolute bottom-4 left-4 right-4 z-10">
          <div className="bg-black/80 text-white p-3 rounded-lg text-center">
            <p className="text-sm">
              <strong>Basic Avatar Test:</strong> Uses only avatar.glb with procedural animations. 
              If this works, we can build on it.
            </p>
            <div className="mt-2 flex justify-center gap-4">
              <a 
                href="/test-audio-conversation" 
                className="px-3 py-1 bg-green-600 hover:bg-green-500 text-xs rounded transition-colors"
              >
                Test Full System
              </a>
              <a 
                href="/test-model-inspector" 
                className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-xs rounded transition-colors"
              >
                Inspect Models
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}