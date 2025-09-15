/**
 * Model Tester Component
 * Tests loading of different avatar models to debug issues
 */

"use client";

import { useState, Suspense } from "react";
import { useGLTF } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";

// Test component for individual model
const TestModel = ({ modelPath, position = [0, 0, 0] }) => {
  const [error, setError] = useState(null);
  
  let gltf;
  try {
    gltf = useGLTF(modelPath);
  } catch (err) {
    setError(err);
    return (
      <mesh position={position}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="red" />
      </mesh>
    );
  }

  if (!gltf || !gltf.scene) {
    return (
      <mesh position={position}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="yellow" />
      </mesh>
    );
  }

  const scene = gltf.scene.clone();
  
  return (
    <primitive 
      object={scene} 
      position={position}
      scale={[1, 1, 1]}
    />
  );
};

const ModelTester = () => {
  const models = [
    { path: '/models/avatars/avatar.glb', name: 'Default Avatar', position: [-2, 0, 0] },
    { path: '/models/avatars/avatar_thinking.glb', name: 'Thinking Avatar', position: [0, 0, 0] },
    { path: '/models/avatars/avatar_talking.glb', name: 'Talking Avatar', position: [2, 0, 0] }
  ];

  return (
    <div className="w-full h-screen bg-gray-900">
      <div className="absolute top-4 left-4 z-10 bg-black/80 text-white p-4 rounded">
        <h2 className="text-lg font-bold mb-2">Avatar Model Test</h2>
        <div className="space-y-1 text-sm">
          {models.map((model, index) => (
            <div key={index} className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-400 rounded-full"></div>
              <span>{model.name}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 text-xs text-gray-300">
          <p>Red cube = Loading error</p>
          <p>Yellow cube = No scene data</p>
          <p>3D model = Success</p>
        </div>
      </div>
      
      <Canvas
        camera={{ position: [0, 2, 5], fov: 50 }}
        style={{ width: '100%', height: '100%' }}
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        
        <Suspense fallback={null}>
          {models.map((model, index) => (
            <TestModel 
              key={index}
              modelPath={model.path} 
              position={model.position}
            />
          ))}
        </Suspense>
        
        {/* Ground plane for reference */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]}>
          <planeGeometry args={[10, 10]} />
          <meshBasicMaterial color="#333" />
        </mesh>
      </Canvas>
    </div>
  );
};

// Preload all models
useGLTF.preload('/models/avatars/avatar.glb');
useGLTF.preload('/models/avatars/avatar_thinking.glb');
useGLTF.preload('/models/avatars/avatar_talking.glb');

export default ModelTester;