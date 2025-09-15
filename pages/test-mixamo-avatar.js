/**
 * Mixamo Avatar Test Page
 * Tests the specialized Mixamo avatar component
 */

import { useState } from 'react';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import { useChatStore } from '../lib/chatStore';

// Dynamically import 3D components to avoid SSR issues
const Canvas = dynamic(() => import('@react-three/fiber').then(mod => ({ default: mod.Canvas })), { ssr: false });
const OrbitControls = dynamic(() => import('@react-three/drei').then(mod => ({ default: mod.OrbitControls })), { ssr: false });
const MixamoAvatar = dynamic(() => import('../components/3d/models/MixamoAvatar'), { ssr: false });

const Scene3D = () => {
  return (
    <Canvas
      camera={{ position: [0, 2, 5], fov: 50 }}
      style={{ width: '100%', height: '100%' }}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      <pointLight position={[-10, -10, -5]} intensity={0.3} />
      
      <OrbitControls 
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={2}
        maxDistance={10}
      />
      
      <MixamoAvatar
        position={[0, -1, 0]}
        scale={[1, 1, 1]}
        rotation={[0, 0, 0]}
      />
      
      {/* Ground plane for reference */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshBasicMaterial color="#333" />
      </mesh>
      
      {/* Grid helper */}
      <gridHelper args={[10, 10]} position={[0, -1.99, 0]} />
    </Canvas>
  );
};

export default function TestMixamoAvatar() {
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
        <title>Mixamo Avatar Test - R3F AI Chatbot</title>
        <meta name="description" content="Test Mixamo-rigged avatar models" />
      </Head>

      <div className="h-screen w-screen bg-gray-900 relative">
        {/* Controls Panel */}
        <div className="absolute top-4 left-4 z-10 bg-black/80 text-white p-4 rounded-lg space-y-4 max-w-sm">
          <h2 className="text-lg font-bold">Mixamo Avatar Test</h2>
          
          {/* Current State Display */}
          <div>
            <h3 className="text-sm font-medium mb-2">Current State</h3>
            <div className="text-xs space-y-1 bg-gray-800 p-2 rounded">
              <div>Animation: <span className="font-mono text-blue-400">{avatarState.animation}</span></div>
              <div>Emotion: <span className="font-mono text-green-400">{avatarState.emotion}</span></div>
              <div>Speaking: <span className="font-mono text-yellow-400">{avatarState.isSpeaking ? 'Yes' : 'No'}</span></div>
              <div>Listening: <span className="font-mono text-purple-400">{avatarState.isListening ? 'Yes' : 'No'}</span></div>
            </div>
          </div>

          {/* Expected Model */}
          <div>
            <h3 className="text-sm font-medium mb-2">Expected Model</h3>
            <div className="text-xs font-mono bg-gray-800 p-2 rounded text-green-400">
              {avatarState.animation === 'thinking' ? 'avatar_thinking.glb (Mixamo)' :
               avatarState.animation === 'speaking' ? 'avatar_talking.glb (Mixamo)' :
               'avatar.glb (Default)'}
            </div>
          </div>

          {/* Animation Test Controls */}
          <div>
            <h3 className="text-sm font-medium mb-2">Test Animations</h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setAvatarState('idle', 'neutral')}
                className={`px-3 py-2 text-xs rounded transition-colors ${
                  avatarState.animation === 'idle' 
                    ? 'bg-blue-600' : 'bg-gray-600 hover:bg-gray-500'
                }`}
              >
                🧘 Idle
              </button>
              <button
                onClick={() => setAvatarState('thinking', 'thinking', false, false)}
                className={`px-3 py-2 text-xs rounded transition-colors ${
                  avatarState.animation === 'thinking' 
                    ? 'bg-purple-600' : 'bg-gray-600 hover:bg-gray-500'
                }`}
              >
                🤔 Thinking
              </button>
              <button
                onClick={() => setAvatarState('speaking', 'happy', true, false)}
                className={`px-3 py-2 text-xs rounded transition-colors ${
                  avatarState.animation === 'speaking' 
                    ? 'bg-green-600' : 'bg-gray-600 hover:bg-gray-500'
                }`}
              >
                🗣️ Speaking
              </button>
              <button
                onClick={() => setAvatarState('thinking', 'thinking', false, true)}
                className={`px-3 py-2 text-xs rounded transition-colors ${
                  avatarState.isListening 
                    ? 'bg-red-600' : 'bg-gray-600 hover:bg-gray-500'
                }`}
              >
                👂 Listening
              </button>
            </div>
          </div>

          {/* Instructions */}
          <div className="text-xs text-gray-300 border-t border-gray-600 pt-2">
            <p><strong>What to Look For:</strong></p>
            <ul className="mt-1 space-y-1">
              <li>• Avatar model changes when switching states</li>
              <li>• Mixamo animations play automatically</li>
              <li>• Console logs show model loading info</li>
              <li>• Color indicator shows current state</li>
            </ul>
          </div>

          {/* Debug Info */}
          <div className="text-xs text-gray-300 border-t border-gray-600 pt-2">
            <p><strong>Check Browser Console for:</strong></p>
            <ul className="mt-1 space-y-1">
              <li>• Model loading messages</li>
              <li>• Animation names and counts</li>
              <li>• Any error messages</li>
            </ul>
          </div>
        </div>

        {/* 3D Scene */}
        <Scene3D />

        {/* Bottom Info */}
        <div className="absolute bottom-4 left-4 right-4 z-10">
          <div className="bg-black/80 text-white p-3 rounded-lg text-center">
            <p className="text-sm">
              <strong>Mixamo Avatar Test:</strong> This component is specifically designed for Mixamo-rigged models with animations.
            </p>
            <div className="mt-2 flex justify-center gap-4">
              <a 
                href="/test-model-inspector" 
                className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-xs rounded transition-colors"
              >
                Inspect Models
              </a>
              <a 
                href="/test-simple-avatar" 
                className="px-3 py-1 bg-green-600 hover:bg-green-500 text-xs rounded transition-colors"
              >
                Test States
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}