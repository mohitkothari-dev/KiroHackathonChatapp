/**
 * Avatar Comparison Test Page
 * Compares the original Avatar component with SingleModelAvatar
 */

import { useState } from 'react';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import { useChatStore } from '../lib/chatStore';

// Import 3D components normally - we'll handle SSR with dynamic import of the whole scene
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import Avatar from '../components/3d/models/Avatar';
import SingleModelAvatar from '../components/3d/models/SingleModelAvatar';

const Scene3D = ({ useOriginal = true }) => {
  return (
    <Canvas
      camera={{ position: [0, 2, 5], fov: 50 }}
      style={{ width: '100%', height: '100%' }}
    >
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      
      <OrbitControls 
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={2}
        maxDistance={10}
      />
      
      {useOriginal ? (
        <Avatar
          position={[0, -1, 0]}
          scale={[1, 1, 1]}
          rotation={[0, 0, 0]}
        />
      ) : (
        <SingleModelAvatar
          position={[0, -1, 0]}
          scale={[1, 1, 1]}
          rotation={[0, 0, 0]}
        />
      )}
      
      {/* Ground plane for reference */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshBasicMaterial color="#333" />
      </mesh>
    </Canvas>
  );
};

// Dynamically import the 3D scene to avoid SSR issues
const DynamicScene3D = dynamic(() => Promise.resolve(Scene3D), { 
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-gray-800">
      <div className="text-white text-center">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p>Loading 3D Scene...</p>
      </div>
    </div>
  )
});

export default function TestAvatarComparison() {
  const [useOriginal, setUseOriginal] = useState(true);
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
        <title>Avatar Comparison Test - R3F AI Chatbot</title>
        <meta name="description" content="Compare avatar implementations" />
      </Head>

      <div className="h-screen w-screen bg-gray-900 relative">
        {/* Controls Panel */}
        <div className="absolute top-4 left-4 z-10 bg-black/80 text-white p-4 rounded-lg space-y-4 max-w-sm">
          <h2 className="text-lg font-bold">Avatar Comparison Test</h2>
          
          {/* Avatar Type Toggle */}
          <div>
            <h3 className="text-sm font-medium mb-2">Avatar Type</h3>
            <div className="flex gap-2">
              <button
                onClick={() => setUseOriginal(true)}
                className={`px-3 py-1 text-sm rounded ${
                  useOriginal ? 'bg-blue-600' : 'bg-gray-600'
                }`}
              >
                Multi-Model Avatar
              </button>
              <button
                onClick={() => setUseOriginal(false)}
                className={`px-3 py-1 text-sm rounded ${
                  !useOriginal ? 'bg-blue-600' : 'bg-gray-600'
                }`}
              >
                Single Model Avatar
              </button>
            </div>
          </div>

          {/* Current State Display */}
          <div>
            <h3 className="text-sm font-medium mb-2">Current State</h3>
            <div className="text-xs space-y-1">
              <div>Animation: <span className="font-mono">{avatarState.animation}</span></div>
              <div>Emotion: <span className="font-mono">{avatarState.emotion}</span></div>
              <div>Speaking: <span className="font-mono">{avatarState.isSpeaking ? 'Yes' : 'No'}</span></div>
              <div>Listening: <span className="font-mono">{avatarState.isListening ? 'Yes' : 'No'}</span></div>
            </div>
          </div>

          {/* Animation Test Controls */}
          <div>
            <h3 className="text-sm font-medium mb-2">Test Animations</h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setAvatarState('idle', 'neutral')}
                className="px-3 py-1 bg-gray-600 hover:bg-gray-500 text-xs rounded"
              >
                Idle
              </button>
              <button
                onClick={() => setAvatarState('thinking', 'thinking', false, false)}
                className="px-3 py-1 bg-purple-600 hover:bg-purple-500 text-xs rounded"
              >
                Thinking
              </button>
              <button
                onClick={() => setAvatarState('speaking', 'happy', true, false)}
                className="px-3 py-1 bg-green-600 hover:bg-green-500 text-xs rounded"
              >
                Speaking
              </button>
              <button
                onClick={() => setAvatarState('thinking', 'thinking', false, true)}
                className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-xs rounded"
              >
                Listening
              </button>
            </div>
          </div>

          {/* Expected Model Path */}
          {useOriginal && (
            <div>
              <h3 className="text-sm font-medium mb-2">Expected Model</h3>
              <div className="text-xs font-mono bg-gray-800 p-2 rounded">
                {avatarState.animation === 'thinking' ? '/models/avatars/avatar_thinking.glb' :
                 avatarState.animation === 'speaking' ? '/models/avatars/avatar_talking.glb' :
                 '/models/avatars/avatar.glb'}
              </div>
            </div>
          )}

          {/* Instructions */}
          <div className="text-xs text-gray-300 border-t border-gray-600 pt-2">
            <p><strong>Multi-Model:</strong> Uses different .glb files for each state</p>
            <p><strong>Single Model:</strong> Uses only avatar.glb with procedural animations</p>
            <p className="mt-2">Compare which approach works better for your models.</p>
          </div>
        </div>

        {/* 3D Scene */}
        <DynamicScene3D useOriginal={useOriginal} />
      </div>
    </>
  );
}