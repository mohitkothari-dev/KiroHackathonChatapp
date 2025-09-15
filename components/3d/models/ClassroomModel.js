/**
 * Classroom 3D Model Component
 * Loads and renders the classroom environment
 */

'use client';

import React, { useRef, useEffect } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';

const ClassroomModel = ({ 
  position = [0, 0, 0], 
  scale = [1, 1, 1], 
  rotation = [0, 0, 0],
  interactive = true 
}) => {
  const groupRef = useRef();
  const { scene, nodes, materials } = useGLTF('/models/environments/classroom.glb');

  // Clone the scene to avoid issues with multiple instances
  const clonedScene = scene.clone();

  // Optional: Add subtle animation to the classroom
  useFrame((state) => {
    if (interactive && groupRef.current) {
      // Very subtle floating animation
      groupRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.5) * 0.01;
    }
  });

  // Set up shadows and materials
  useEffect(() => {
    if (clonedScene) {
      clonedScene.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          
          // Enhance materials if needed
          if (child.material) {
            child.material.envMapIntensity = 0.5;
          }
        }
      });
    }
  }, [clonedScene]);

  return (
    <group 
      ref={groupRef}
      position={position}
      scale={scale}
      rotation={rotation}
    >
      <primitive object={clonedScene} />
    </group>
  );
};

// Preload the classroom model for better performance
useGLTF.preload('/models/environments/classroom.glb');

export default ClassroomModel;