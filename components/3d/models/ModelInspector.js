/**
 * Model Inspector Component
 * Detailed inspection of GLB model structure and animations
 */

"use client";

import { useState, useEffect } from "react";
import { useGLTF } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";

// Individual model inspector
const ModelDetails = ({ modelPath, modelName }) => {
  const [details, setDetails] = useState(null);
  const [error, setError] = useState(null);
  
  let gltf;
  try {
    gltf = useGLTF(modelPath);
  } catch (err) {
    setError(err.message);
    return (
      <div className="bg-red-900/30 border border-red-500/50 rounded p-4">
        <h3 className="text-red-400 font-bold">{modelName}</h3>
        <p className="text-red-300 text-sm">Error: {err.message}</p>
      </div>
    );
  }

  useEffect(() => {
    if (gltf) {
      const inspectObject = (obj, depth = 0) => {
        const indent = '  '.repeat(depth);
        let info = `${indent}${obj.name || 'Unnamed'} (${obj.type})`;
        
        if (obj.type === 'Mesh') {
          info += ` - Geometry: ${obj.geometry?.type}, Material: ${obj.material?.type}`;
        }
        
        if (obj.children && obj.children.length > 0) {
          info += `\n${obj.children.map(child => inspectObject(child, depth + 1)).join('\n')}`;
        }
        
        return info;
      };

      const modelDetails = {
        hasScene: !!gltf.scene,
        sceneChildren: gltf.scene?.children?.length || 0,
        animations: gltf.animations?.length || 0,
        animationNames: gltf.animations?.map(anim => anim.name) || [],
        animationDurations: gltf.animations?.map(anim => anim.duration) || [],
        sceneStructure: gltf.scene ? inspectObject(gltf.scene) : 'No scene',
        materials: [],
        meshes: [],
        bones: []
      };

      // Collect materials, meshes, and bones
      if (gltf.scene) {
        gltf.scene.traverse((child) => {
          if (child.type === 'Mesh') {
            modelDetails.meshes.push(child.name || 'Unnamed Mesh');
            if (child.material) {
              const matName = child.material.name || 'Unnamed Material';
              if (!modelDetails.materials.includes(matName)) {
                modelDetails.materials.push(matName);
              }
            }
          }
          if (child.type === 'Bone') {
            modelDetails.bones.push(child.name || 'Unnamed Bone');
          }
        });
      }

      setDetails(modelDetails);
    }
  }, [gltf]);

  if (error) {
    return (
      <div className="bg-red-900/30 border border-red-500/50 rounded p-4">
        <h3 className="text-red-400 font-bold">{modelName}</h3>
        <p className="text-red-300 text-sm">Error: {error}</p>
      </div>
    );
  }

  if (!details) {
    return (
      <div className="bg-gray-800 border border-gray-600 rounded p-4">
        <h3 className="text-gray-400 font-bold">{modelName}</h3>
        <p className="text-gray-300 text-sm">Loading...</p>
      </div>
    );
  }

  const statusColor = details.hasScene ? 'green' : 'red';
  const animationColor = details.animations > 0 ? 'blue' : 'yellow';

  return (
    <div className={`bg-${statusColor}-900/30 border border-${statusColor}-500/50 rounded p-4`}>
      <h3 className={`text-${statusColor}-400 font-bold mb-2`}>{modelName}</h3>
      
      <div className="space-y-2 text-sm">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <span className="text-white/60">Has Scene:</span>
            <span className={`ml-2 text-${statusColor}-400`}>
              {details.hasScene ? 'Yes' : 'No'}
            </span>
          </div>
          <div>
            <span className="text-white/60">Children:</span>
            <span className="ml-2 text-white">{details.sceneChildren}</span>
          </div>
          <div>
            <span className="text-white/60">Animations:</span>
            <span className={`ml-2 text-${animationColor}-400`}>{details.animations}</span>
          </div>
          <div>
            <span className="text-white/60">Meshes:</span>
            <span className="ml-2 text-white">{details.meshes.length}</span>
          </div>
          <div>
            <span className="text-white/60">Materials:</span>
            <span className="ml-2 text-white">{details.materials.length}</span>
          </div>
          <div>
            <span className="text-white/60">Bones:</span>
            <span className="ml-2 text-white">{details.bones.length}</span>
          </div>
        </div>

        {details.animations > 0 && (
          <div>
            <span className="text-white/60">Animation Names:</span>
            <div className="ml-2 text-blue-400 text-xs">
              {details.animationNames.map((name, i) => (
                <div key={i}>
                  {name || `Animation ${i}`} ({details.animationDurations[i]?.toFixed(2)}s)
                </div>
              ))}
            </div>
          </div>
        )}

        {details.meshes.length > 0 && (
          <div>
            <span className="text-white/60">Mesh Names:</span>
            <div className="ml-2 text-gray-300 text-xs">
              {details.meshes.slice(0, 3).join(', ')}
              {details.meshes.length > 3 && ` +${details.meshes.length - 3} more`}
            </div>
          </div>
        )}

        <details className="mt-2">
          <summary className="text-white/60 cursor-pointer text-xs">Scene Structure</summary>
          <pre className="text-xs text-gray-300 mt-1 overflow-x-auto bg-black/30 p-2 rounded">
            {details.sceneStructure}
          </pre>
        </details>
      </div>
    </div>
  );
};

const ModelInspector = () => {
  const models = [
    { path: '/models/avatars/avatar.glb', name: 'Default Avatar' },
    { path: '/models/avatars/avatar_thinking.glb', name: 'Thinking Avatar (Mixamo)' },
    { path: '/models/avatars/avatar_talking.glb', name: 'Talking Avatar (Mixamo)' }
  ];

  return (
    <div className="w-full min-h-screen bg-gray-900 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8">Model Inspector</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {models.map((model, index) => (
            <ModelDetails 
              key={index}
              modelPath={model.path} 
              modelName={model.name}
            />
          ))}
        </div>

        <div className="bg-black/20 backdrop-blur-sm rounded-lg p-6 border border-white/10">
          <h2 className="text-xl font-semibold text-white mb-4">Analysis Guide</h2>
          <div className="space-y-3 text-sm text-white/80">
            <div className="flex items-start space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full mt-1 flex-shrink-0"></div>
              <div>
                <strong className="text-green-400">Green:</strong> Model loads successfully with scene data
              </div>
            </div>
            <div className="flex items-start space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full mt-1 flex-shrink-0"></div>
              <div>
                <strong className="text-red-400">Red:</strong> Model fails to load or has no scene
              </div>
            </div>
            <div className="flex items-start space-x-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full mt-1 flex-shrink-0"></div>
              <div>
                <strong className="text-blue-400">Blue Animation Count:</strong> Model has animations (Mixamo models should have this)
              </div>
            </div>
            <div className="flex items-start space-x-2">
              <div className="w-3 h-3 bg-yellow-500 rounded-full mt-1 flex-shrink-0"></div>
              <div>
                <strong className="text-yellow-400">Yellow Animation Count:</strong> Model has no animations (static model)
              </div>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-blue-900/30 rounded border border-blue-500/30">
            <h3 className="text-blue-200 font-medium mb-2">Expected for Mixamo Models:</h3>
            <ul className="text-blue-200 text-sm space-y-1">
              <li>• Should have scene data (green status)</li>
              <li>• Should have 1+ animations (blue count)</li>
              <li>• Should have bones for rigging</li>
              <li>• Animation names should be visible</li>
            </ul>
          </div>
        </div>

        <div className="mt-6 flex gap-4">
          <a 
            href="/test-mixamo-avatar" 
            className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded transition-colors"
          >
            Test Mixamo Avatar
          </a>
          <a 
            href="/test-simple-avatar" 
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded transition-colors"
          >
            Test State Management
          </a>
        </div>
      </div>
    </div>
  );
};

// Preload all models for inspection
useGLTF.preload('/models/avatars/avatar.glb');
useGLTF.preload('/models/avatars/avatar_thinking.glb');
useGLTF.preload('/models/avatars/avatar_talking.glb');

export default ModelInspector;