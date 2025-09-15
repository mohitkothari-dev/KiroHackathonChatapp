/**
 * Visual Feedback System
 * Provides visual responses to user interactions and system states
 */

'use client';

import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, Ring, Text } from '@react-three/drei';
import * as THREE from 'three';

const PulseRing = ({ position, active, color = '#60a5fa', size = 1, speed = 2 }) => {
  const ringRef = useRef();
  const [opacity, setOpacity] = useState(0);

  useFrame((state) => {
    if (ringRef.current && active) {
      const time = state.clock.elapsedTime;
      const pulse = Math.sin(time * speed) * 0.5 + 0.5;
      
      ringRef.current.scale.setScalar(size * (0.8 + pulse * 0.4));
      setOpacity(pulse * 0.6);
      ringRef.current.rotation.z += 0.02;
    } else {
      setOpacity(0);
    }
  });

  if (!active) return null;

  return (
    <Ring
      ref={ringRef}
      position={position}
      args={[0.8, 1.2, 16]}
    >
      <meshBasicMaterial 
        color={color} 
        transparent 
        opacity={opacity}
        side={THREE.DoubleSide}
      />
    </Ring>
  );
};

const FloatingOrb = ({ position, active, color = '#60a5fa', message }) => {
  const orbRef = useRef();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (active) {
      setVisible(true);
      const timer = setTimeout(() => setVisible(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [active]);

  useFrame((state) => {
    if (orbRef.current && visible) {
      const time = state.clock.elapsedTime;
      orbRef.current.position.y = position[1] + Math.sin(time * 3) * 0.2;
      orbRef.current.rotation.y += 0.05;
      
      const scale = Math.sin(time * 4) * 0.1 + 0.9;
      orbRef.current.scale.setScalar(scale);
    }
  });

  if (!visible) return null;

  return (
    <group ref={orbRef} position={position}>
      <Sphere args={[0.15]}>
        <meshBasicMaterial 
          color={color} 
          transparent 
          opacity={0.8}
          emissive={color}
          emissiveIntensity={0.3}
        />
      </Sphere>
      {message && (
        <Text
          position={[0, 0.5, 0]}
          fontSize={0.15}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.01}
          outlineColor="#000000"
          maxWidth={2}
        >
          {message}
        </Text>
      )}
    </group>
  );
};

const WaveEffect = ({ position, active, color = '#60a5fa', intensity = 1 }) => {
  const waveRefs = useRef([]);
  
  useFrame((state) => {
    if (active && waveRefs.current.length > 0) {
      const time = state.clock.elapsedTime;
      
      waveRefs.current.forEach((wave, index) => {
        if (wave) {
          const offset = index * 0.5;
          const scale = Math.sin(time * 2 + offset) * intensity + 1;
          const opacity = Math.max(0, Math.sin(time * 2 + offset) * 0.5);
          
          wave.scale.setScalar(scale);
          wave.material.opacity = opacity;
        }
      });
    }
  });

  if (!active) return null;

  return (
    <group position={position}>
      {[0, 1, 2].map((index) => (
        <Ring
          key={index}
          ref={(el) => (waveRefs.current[index] = el)}
          args={[0.5 + index * 0.3, 0.7 + index * 0.3, 16]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <meshBasicMaterial 
            color={color} 
            transparent 
            opacity={0}
            side={THREE.DoubleSide}
          />
        </Ring>
      ))}
    </group>
  );
};

const StatusIndicator = ({ position, status, message }) => {
  const colors = {
    speaking: '#10b981',
    listening: '#f59e0b',
    thinking: '#8b5cf6',
    loading: '#06b6d4',
    error: '#ef4444',
    success: '#22c55e'
  };

  const color = colors[status] || '#64748b';

  return (
    <group position={position}>
      <Sphere args={[0.1]}>
        <meshBasicMaterial 
          color={color} 
          transparent 
          opacity={0.9}
          emissive={color}
          emissiveIntensity={0.2}
        />
      </Sphere>
      {message && (
        <Text
          position={[0, 0.3, 0]}
          fontSize={0.12}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.01}
          outlineColor="#000000"
        >
          {message}
        </Text>
      )}
    </group>
  );
};

const VisualFeedback = ({ 
  chatState = {},
  avatarPosition = [-10, 0, 6],
  enableMobile = true
}) => {
  const [lastInteraction, setLastInteraction] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);

  // Reduce effects on mobile for performance
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const shouldShowEffect = enableMobile || !isMobile;

  // Track message completion for success feedback
  useEffect(() => {
    if (chatState.messages && chatState.messages.length > 0) {
      const lastMessage = chatState.messages[chatState.messages.length - 1];
      if (lastMessage.sender === 'ai' && !chatState.isLoading) {
        setShowSuccess(true);
        const timer = setTimeout(() => setShowSuccess(false), 2000);
        return () => clearTimeout(timer);
      }
    }
  }, [chatState.messages, chatState.isLoading]);

  // Track interaction changes
  useEffect(() => {
    const currentState = {
      isSpeaking: chatState.avatarState?.isSpeaking,
      isListening: chatState.avatarState?.isListening,
      isLoading: chatState.isLoading
    };

    if (JSON.stringify(currentState) !== JSON.stringify(lastInteraction)) {
      setLastInteraction(currentState);
    }
  }, [chatState.avatarState, chatState.isLoading, lastInteraction]);

  if (!shouldShowEffect) {
    return null; // Skip effects on mobile if disabled
  }

  return (
    <group>
      {/* Speaking feedback */}
      <PulseRing
        position={[avatarPosition[0], avatarPosition[1] + 0.5, avatarPosition[2]]}
        active={chatState.avatarState?.isSpeaking}
        color="#10b981"
        size={1.2}
        speed={3}
      />

      {/* Listening feedback */}
      <WaveEffect
        position={[avatarPosition[0], avatarPosition[1] - 0.5, avatarPosition[2]]}
        active={chatState.avatarState?.isListening}
        color="#f59e0b"
        intensity={0.8}
      />

      {/* Loading/thinking feedback */}
      <PulseRing
        position={[avatarPosition[0], avatarPosition[1] + 1, avatarPosition[2]]}
        active={chatState.isLoading}
        color="#8b5cf6"
        size={0.8}
        speed={4}
      />

      {/* Success feedback */}
      <FloatingOrb
        position={[avatarPosition[0] + 1, avatarPosition[1] + 1.5, avatarPosition[2]]}
        active={showSuccess}
        color="#22c55e"
        message="✓"
      />

      {/* Error feedback */}
      <FloatingOrb
        position={[avatarPosition[0] - 1, avatarPosition[1] + 1.5, avatarPosition[2]]}
        active={showError}
        color="#ef4444"
        message="!"
      />

      {/* Status indicators */}
      {chatState.avatarState?.isSpeaking && (
        <StatusIndicator
          position={[avatarPosition[0] + 2, avatarPosition[1] + 0.5, avatarPosition[2]]}
          status="speaking"
          message="Speaking"
        />
      )}

      {chatState.avatarState?.isListening && (
        <StatusIndicator
          position={[avatarPosition[0] + 2, avatarPosition[1], avatarPosition[2]]}
          status="listening"
          message="Listening"
        />
      )}

      {chatState.isLoading && (
        <StatusIndicator
          position={[avatarPosition[0] + 2, avatarPosition[1] - 0.5, avatarPosition[2]]}
          status="thinking"
          message="Thinking"
        />
      )}
    </group>
  );
};

export default VisualFeedback;