/**
 * Dynamic Lighting System
 * Responds to conversation activity and user interactions
 */

'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const DynamicLighting = ({ 
  chatState = {},
  theme = 'classroom',
  lighting = 'day',
  qualitySettings = {}
}) => {
  const mainLightRef = useRef();
  const accentLightRef = useRef();
  const ambientLightRef = useRef();
  const spotLightRef = useRef();

  // Base lighting configuration
  const lightingConfig = useMemo(() => {
    const configs = {
      day: {
        mainIntensity: 1.2,
        ambientIntensity: 0.4,
        accentIntensity: 0.3,
        spotIntensity: 0.8,
        mainColor: '#ffffff',
        ambientColor: '#87ceeb',
        accentColor: '#ffd700',
        spotColor: '#ffffff'
      },
      night: {
        mainIntensity: 0.6,
        ambientIntensity: 0.2,
        accentIntensity: 0.5,
        spotIntensity: 1.2,
        mainColor: '#4169e1',
        ambientColor: '#191970',
        accentColor: '#ffa500',
        spotColor: '#fffacd'
      },
      ambient: {
        mainIntensity: 0.8,
        ambientIntensity: 0.6,
        accentIntensity: 0.4,
        spotIntensity: 0.6,
        mainColor: '#f0f8ff',
        ambientColor: '#e6e6fa',
        accentColor: '#dda0dd',
        spotColor: '#f5f5dc'
      }
    };
    return configs[lighting] || configs.day;
  }, [lighting]);

  // Dynamic intensity modifiers based on conversation state
  const getIntensityModifier = () => {
    const { avatarState, isLoading } = chatState;
    
    if (avatarState?.isSpeaking) {
      return {
        main: 1.3,
        ambient: 1.2,
        accent: 1.5,
        spot: 1.4,
        pulse: true
      };
    } else if (avatarState?.isListening) {
      return {
        main: 1.1,
        ambient: 1.3,
        accent: 1.2,
        spot: 1.1,
        pulse: false
      };
    } else if (isLoading) {
      return {
        main: 0.9,
        ambient: 1.1,
        accent: 1.3,
        spot: 0.8,
        pulse: true
      };
    }
    
    return {
      main: 1,
      ambient: 1,
      accent: 1,
      spot: 1,
      pulse: false
    };
  };

  // Animation loop
  useFrame((state) => {
    const modifier = getIntensityModifier();
    const time = state.clock.elapsedTime;

    // Main directional light
    if (mainLightRef.current) {
      const targetIntensity = lightingConfig.mainIntensity * modifier.main;
      const pulseEffect = modifier.pulse ? Math.sin(time * 3) * 0.1 + 1 : 1;
      
      mainLightRef.current.intensity = THREE.MathUtils.lerp(
        mainLightRef.current.intensity,
        targetIntensity * pulseEffect,
        0.05
      );

      // Subtle movement for dynamic feel
      mainLightRef.current.position.x = 5 + Math.sin(time * 0.5) * 0.5;
      mainLightRef.current.position.z = 5 + Math.cos(time * 0.3) * 0.3;
    }

    // Ambient light
    if (ambientLightRef.current) {
      const targetIntensity = lightingConfig.ambientIntensity * modifier.ambient;
      const pulseEffect = modifier.pulse && chatState.avatarState?.isListening 
        ? Math.sin(time * 2) * 0.15 + 1 
        : 1;
      
      ambientLightRef.current.intensity = THREE.MathUtils.lerp(
        ambientLightRef.current.intensity,
        targetIntensity * pulseEffect,
        0.03
      );
    }

    // Accent light (rim lighting)
    if (accentLightRef.current) {
      const targetIntensity = lightingConfig.accentIntensity * modifier.accent;
      
      accentLightRef.current.intensity = THREE.MathUtils.lerp(
        accentLightRef.current.intensity,
        targetIntensity,
        0.04
      );

      // Color shift based on emotion
      const emotion = chatState.avatarState?.emotion || 'neutral';
      let targetColor = lightingConfig.accentColor;
      
      switch (emotion) {
        case 'happy':
          targetColor = '#ffd700'; // Gold
          break;
        case 'thinking':
          targetColor = '#8b5cf6'; // Purple
          break;
        case 'surprised':
          targetColor = '#06b6d4'; // Cyan
          break;
        default:
          targetColor = lightingConfig.accentColor;
      }
      
      accentLightRef.current.color.lerp(new THREE.Color(targetColor), 0.02);
    }

    // Spotlight for avatar focus
    if (spotLightRef.current) {
      const targetIntensity = lightingConfig.spotIntensity * modifier.spot;
      
      spotLightRef.current.intensity = THREE.MathUtils.lerp(
        spotLightRef.current.intensity,
        targetIntensity,
        0.06
      );

      // Focus on avatar when speaking
      if (chatState.avatarState?.isSpeaking) {
        spotLightRef.current.target.position.set(-10, 0, 6); // Avatar position
        spotLightRef.current.angle = Math.PI / 6; // Narrow focus
      } else {
        spotLightRef.current.target.position.set(-8, 0, 4); // Broader area
        spotLightRef.current.angle = Math.PI / 4; // Wider spread
      }
    }
  });

  return (
    <>
      {/* Main directional light */}
      <directionalLight
        ref={mainLightRef}
        position={[5, 10, 5]}
        intensity={lightingConfig.mainIntensity}
        color={lightingConfig.mainColor}
        castShadow={qualitySettings.shadows !== false}
        shadow-mapSize-width={qualitySettings.shadowMapSize || 2048}
        shadow-mapSize-height={qualitySettings.shadowMapSize || 2048}
        shadow-camera-far={50}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
        shadow-bias={-0.0001}
      />

      {/* Ambient light */}
      <ambientLight 
        ref={ambientLightRef}
        intensity={lightingConfig.ambientIntensity}
        color={lightingConfig.ambientColor}
      />

      {/* Accent/rim light */}
      <directionalLight
        ref={accentLightRef}
        position={[-5, 8, -8]}
        intensity={lightingConfig.accentIntensity}
        color={lightingConfig.accentColor}
      />

      {/* Spotlight for avatar focus */}
      <spotLight
        ref={spotLightRef}
        position={[-8, 8, 10]}
        intensity={lightingConfig.spotIntensity}
        color={lightingConfig.spotColor}
        angle={Math.PI / 4}
        penumbra={0.5}
        distance={20}
        decay={2}
        castShadow={qualitySettings.shadows !== false}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      {/* Fill lights for softer shadows */}
      <pointLight
        position={[-15, 3, 8]}
        intensity={0.2}
        color="#87ceeb"
        distance={10}
        decay={2}
      />
      
      <pointLight
        position={[-5, 3, 2]}
        intensity={0.15}
        color="#ffeaa7"
        distance={8}
        decay={2}
      />

      {/* Interactive light effects */}
      {chatState.avatarState?.isSpeaking && (
        <pointLight
          position={[-10, 2, 6]} // Near avatar
          intensity={0.5}
          color="#10b981"
          distance={5}
          decay={2}
        />
      )}

      {chatState.avatarState?.isListening && (
        <pointLight
          position={[-10, 1, 6]} // Near avatar
          intensity={0.3}
          color="#f59e0b"
          distance={4}
          decay={2}
        />
      )}

      {chatState.isLoading && (
        <pointLight
          position={[-10, 3, 6]} // Above avatar
          intensity={0.4}
          color="#8b5cf6"
          distance={6}
          decay={2}
        />
      )}
    </>
  );
};

export default DynamicLighting;