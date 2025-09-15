/**
 * Environment Component
 * Sets up virtual environment with lighting and atmosphere
 * Now includes interactive features and dynamic effects
 */

'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { 
  Environment as DreiEnvironment, 
  ContactShadows,
  Sky,
  Sphere
} from '@react-three/drei';
import * as THREE from 'three';
import Particles from './Particles';
import InteractiveObjects from './InteractiveObjects';
import DynamicLighting from './DynamicLighting';
import VisualFeedback from './VisualFeedback';
// ClassroomModel is now loaded directly in Scene.js using Gltf component

const Environment = ({ 
  chatState = {},
  theme = 'classroom', // Default to 'classroom' since it's the only environment available
  lighting = 'day', // 'day', 'night', 'ambient'
  interactive = true,
  qualitySettings = {},
  onObjectClick // Callback for interactive object clicks
}) => {
  const lightRef = useRef();
  const ambientRef = useRef();

  // Dynamic lighting based on conversation activity
  const lightIntensity = useMemo(() => {
    const baseIntensity = lighting === 'day' ? 1.2 : lighting === 'night' ? 0.6 : 0.8;
    const activityBoost = chatState.avatarState?.isSpeaking ? 0.3 : 0;
    return baseIntensity + activityBoost;
  }, [lighting, chatState.avatarState?.isSpeaking]);

  // Animate lighting changes
  useFrame((state) => {
    if (lightRef.current) {
      // Smooth intensity transitions
      lightRef.current.intensity = THREE.MathUtils.lerp(
        lightRef.current.intensity,
        lightIntensity,
        0.05
      );

      // Subtle light movement for dynamic feel
      if (interactive) {
        lightRef.current.position.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.5;
        lightRef.current.position.z = Math.cos(state.clock.elapsedTime * 0.3) * 0.3;
      }
    }

    if (ambientRef.current && chatState.avatarState?.isListening) {
      // Subtle ambient light pulsing when listening
      const pulse = Math.sin(state.clock.elapsedTime * 2) * 0.1 + 0.9;
      ambientRef.current.intensity = 0.4 * pulse;
    }
  });

  // Environment preset based on theme (defaulting to classroom)
  const environmentPreset = useMemo(() => {
    switch (theme) {
      case 'classroom':
        return 'warehouse'; // Good lighting for classroom
      // Add more themes when available
      // case 'nature':
      //   return 'forest';
      // case 'studio':
      //   return 'studio';
      default:
        return 'warehouse'; // Default to classroom-appropriate lighting
    }
  }, [theme]);

  // Sky configuration
  const skyConfig = useMemo(() => {
    if (lighting === 'night') {
      return {
        turbidity: 10,
        rayleigh: 3,
        mieCoefficient: 0.005,
        mieDirectionalG: 0.7,
        elevation: -10, // Sun below horizon
        azimuth: 180,
      };
    } else if (lighting === 'day') {
      return {
        turbidity: 8,
        rayleigh: 6,
        mieCoefficient: 0.005,
        mieDirectionalG: 0.8,
        elevation: 30, // Sun above horizon
        azimuth: 180,
      };
    }
    return null; // No sky for ambient lighting
  }, [lighting]);

  return (
    <>
      {/* HDR Environment */}
      <DreiEnvironment 
        preset={environmentPreset}
        background={theme === 'nature'}
        blur={0.8}
      />

      {/* Sky (for outdoor themes) */}
      {skyConfig && theme === 'nature' && (
        <Sky {...skyConfig} />
      )}

      {/* Dynamic Lighting System - replaces static lights */}
      <DynamicLighting
        chatState={chatState}
        theme={theme}
        lighting={lighting}
        qualitySettings={qualitySettings}
      />

      {/* Legacy lighting for compatibility - reduced intensity */}
      <ambientLight 
        ref={ambientRef}
        intensity={0.2} 
        color="#ffffff" 
      />
      
      <directionalLight
        ref={lightRef}
        position={[5, 10, 5]}
        intensity={lightIntensity * 0.5} // Reduced to complement dynamic lighting
        color="#ffffff"
        castShadow={qualitySettings.shadows !== false}
        shadow-mapSize-width={qualitySettings.shadowMapSize || 2048}
        shadow-mapSize-height={qualitySettings.shadowMapSize || 2048}
        shadow-camera-far={50}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-bias={-0.0001}
      />

      {/* Ground and Shadows */}
      <ContactShadows
        position={[0, -1.7, 0]}
        opacity={0.3}
        scale={8}
        blur={2}
        far={6}
        resolution={512}
        color="#000000"
      />

      {/* Interactive Features */}
      {interactive && (
        <>
          {/* Particle System */}
          <Particles
            chatState={chatState}
            count={100} // Fixed count to prevent buffer resizing
            spread={12}
            speed={0.5}
            opacity={0.6}
            size={0.05}
            color="#60a5fa"
            enableMobile={true}
          />

          {/* Interactive Objects */}
          <InteractiveObjects
            chatState={chatState}
            onObjectClick={onObjectClick}
            theme={theme}
            enableMobile={true}
          />

          {/* Visual Feedback System */}
          <VisualFeedback
            chatState={chatState}
            avatarPosition={[-10, 0, 6]} // Avatar position from Scene.js
            enableMobile={true}
          />
        </>
      )}

      {/* Fog for depth */}
      <fog attach="fog" args={['#f0f0f0', 10, 50]} />
    </>
  );
};

export default Environment;