/**
 * Test Hybrid Avatar
 * Tests the new hybrid approach that uses DefaultAvatar mesh with enhanced animations
 */

import Head from 'next/head';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { useChatStore } from '../lib/chatStore';

// Simple 3D scene component
const TestScene = () => {
  const { Canvas } = require('@react-three/fiber');
  const { OrbitControls } = require('@react-three/drei');
  const HybridAvatar = require('../components/3d/models/HybridAvatar').default;
  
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
      
      <HybridAvatar
        position={[0, -1, 0]}
        scale={[2, 2, 2]}
        rotation={[0, 0, 0]}
      />
      
      {/* Ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshBasicMaterial color="#333" />
      </mesh>
    </Canvas>
  );
};

// Dynamic import to avoid SSR
const DynamicScene = dynamic(() => Promise.resolve(TestScene), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-gray-800">
      <div className="text-white text-center">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p>Loading Hybrid Avatar...</p>
      </div>
    </div>
  )
});

export default function TestHybridAvatar() {
  const { avatarState, updateAvatarState } = useChatStore();

  const setAvatarState = (animation, emotion = 'neutral', isSpeaking = false, isListening = false) => {
    updateAvatarState({ animation, emotion, isSpeaking, isListening });
  };

  return (
    <>
      <Head>
        <title>Hybrid Avatar Test - R3F AI Chatbot</title>
      </Head>

      <div className="h-screen w-screen bg-gray-900 relative">
        {/* Controls */}
        <div className="absolute top-4 left-4 z-10 bg-black/80 text-white p-4 rounded-lg space-y-4 max-w-sm">
          <h2 className="text-lg font-bold">Hybrid Avatar Test</h2>
          
          <div className="text-sm space-y-2">
            <div>Animation: <span className="font-mono text-blue-400">{avatarState.animation}</span></div>
            <div>Type: <span className="font-mono text-green-400">
              {avatarState.animation === 'thinking' ? 'Enhanced Thinking' : 
               avatarState.animation === 'speaking' ? 'Enhanced Speaking' : 
               'Gentle Breathing'}
            </span></div>
          </div>

          <div className="grid grid-cols-1 gap-2">
            <button onClick={() => setAvatarState('idle')} 
                    className={`px-3 py-2 rounded ${avatarState.animation === 'idle' ? 'bg-blue-600' : 'bg-gray-600'}`}>
              🧘 Idle (Gentle Breathing)
            </button>
            <button onClick={() => setAvatarState('thinking')} 
                    className={`px-3 py-2 rounded ${avatarState.animation === 'thinking' ? 'bg-purple-600' : 'bg-gray-600'}`}>
              🤔 Thinking (Subtle Movement)
            </button>
            <button onClick={() => setAvatarState('speaking', 'happy', true)} 
                    className={`px-3 py-2 rounded ${avatarState.animation === 'speaking' ? 'bg-green-600' : 'bg-gray-600'}`}>
              🗣️ Speaking (Natural Animation)
            </button>
          </div>

          <div className="text-xs text-gray-300 border-t border-gray-600 pt-2">
            <p><strong>Hybrid Approach:</strong></p>
            <p>• Uses DefaultAvatar mesh (visible)</p>
            <p>• Enhanced procedural animations</p>
            <p>• No dependency on Mixamo mesh data</p>
          </div>
        </div>

        <DynamicScene />
      </div>
    </>
  );
}