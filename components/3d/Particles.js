/**
 * Interactive Particle System
 * Responds to conversation activity and user interactions
 */

'use client';

import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';

const Particles = ({ 
  chatState = {},
  count = 100,
  spread = 10,
  speed = 0.5,
  opacity = 0.6,
  size = 0.05,
  color = '#60a5fa',
  enableMobile = true
}) => {
  const pointsRef = useRef();
  const positionsRef = useRef();
  const velocitiesRef = useRef();
  const originalPositionsRef = useRef();
  const activeCountRef = useRef(count);
  
  // Use fixed maximum count to avoid buffer resizing
  const maxCount = count;
  
  // Calculate active particle count without changing buffer size
  const getActiveCount = () => {
    if (typeof window !== 'undefined') {
      const isMobile = window.innerWidth < 768;
      return isMobile && enableMobile ? Math.floor(maxCount * 0.3) : maxCount;
    }
    return maxCount;
  };

  // Generate particle positions and velocities with fixed buffer size
  const { positions, velocities, originalPositions } = useMemo(() => {
    const positions = new Float32Array(maxCount * 3);
    const velocities = new Float32Array(maxCount * 3);
    const originalPositions = new Float32Array(maxCount * 3);

    for (let i = 0; i < maxCount; i++) {
      const i3 = i * 3;
      
      // Random positions within spread
      const x = (Math.random() - 0.5) * spread;
      const y = Math.random() * spread * 0.5;
      const z = (Math.random() - 0.5) * spread;
      
      positions[i3] = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = z;
      
      originalPositions[i3] = x;
      originalPositions[i3 + 1] = y;
      originalPositions[i3 + 2] = z;
      
      // Random velocities
      velocities[i3] = (Math.random() - 0.5) * speed;
      velocities[i3 + 1] = (Math.random() - 0.5) * speed * 0.5;
      velocities[i3 + 2] = (Math.random() - 0.5) * speed;
    }

    return { positions, velocities, originalPositions };
  }, [maxCount, spread, speed]);

  // Store references for animation
  useEffect(() => {
    positionsRef.current = positions;
    velocitiesRef.current = velocities;
    originalPositionsRef.current = originalPositions;
    activeCountRef.current = getActiveCount();
  }, [positions, velocities, originalPositions]);

  // Animation based on conversation state
  useFrame(() => {
    if (!pointsRef.current || !positionsRef.current || !velocitiesRef.current) return;

    const positions = positionsRef.current;
    const velocities = velocitiesRef.current;
    const originalPositions = originalPositionsRef.current;
    
    // Get current active count without changing buffer size
    const currentActiveCount = getActiveCount();
    activeCountRef.current = currentActiveCount;
    
    // Activity-based animation intensity
    const isSpeaking = chatState.avatarState?.isSpeaking || false;
    const isListening = chatState.avatarState?.isListening || false;
    const isLoading = chatState.isLoading || false;
    
    let animationIntensity = 1;
    let attractionForce = 0;
    
    if (isSpeaking) {
      animationIntensity = 2.5;
      attractionForce = 0.02;
    } else if (isListening) {
      animationIntensity = 1.8;
      attractionForce = 0.01;
    } else if (isLoading) {
      animationIntensity = 1.5;
    }

    // Update particle positions for all particles in buffer
    for (let i = 0; i < maxCount; i++) {
      const i3 = i * 3;
      
      // Hide inactive particles by moving them far away
      if (i >= currentActiveCount) {
        positions[i3] = 1000;
        positions[i3 + 1] = 1000;
        positions[i3 + 2] = 1000;
        continue;
      }
      
      // Apply velocities with animation intensity for active particles
      positions[i3] += velocities[i3] * animationIntensity * 0.016;
      positions[i3 + 1] += velocities[i3 + 1] * animationIntensity * 0.016;
      positions[i3 + 2] += velocities[i3 + 2] * animationIntensity * 0.016;
      
      // Attraction to center when speaking/listening
      if (attractionForce > 0) {
        const centerX = 0;
        const centerY = 2;
        const centerZ = 0;
        
        positions[i3] += (centerX - positions[i3]) * attractionForce;
        positions[i3 + 1] += (centerY - positions[i3 + 1]) * attractionForce;
        positions[i3 + 2] += (centerZ - positions[i3 + 2]) * attractionForce;
      }
      
      // Boundary wrapping
      if (Math.abs(positions[i3]) > spread) {
        positions[i3] = originalPositions[i3];
        velocities[i3] *= -1;
      }
      if (positions[i3 + 1] > spread || positions[i3 + 1] < -1) {
        positions[i3 + 1] = originalPositions[i3 + 1];
        velocities[i3 + 1] *= -1;
      }
      if (Math.abs(positions[i3 + 2]) > spread) {
        positions[i3 + 2] = originalPositions[i3 + 2];
        velocities[i3 + 2] *= -1;
      }
    }

    // Update geometry
    if (pointsRef.current.geometry.attributes.position) {
      pointsRef.current.geometry.attributes.position.needsUpdate = true;
    }
    
    // Rotation based on activity
    pointsRef.current.rotation.y += (isSpeaking ? 0.01 : 0.005) * animationIntensity;
  });

  // Dynamic color based on conversation state
  const particleColor = useMemo(() => {
    if (chatState.avatarState?.isSpeaking) {
      return '#10b981'; // Green when speaking
    } else if (chatState.avatarState?.isListening) {
      return '#f59e0b'; // Orange when listening
    } else if (chatState.isLoading) {
      return '#8b5cf6'; // Purple when loading
    }
    return color; // Default blue
  }, [chatState.avatarState?.isSpeaking, chatState.avatarState?.isListening, chatState.isLoading, color]);

  // Dynamic opacity based on activity
  const particleOpacity = useMemo(() => {
    const baseOpacity = opacity;
    if (chatState.avatarState?.isSpeaking) {
      return Math.min(baseOpacity * 1.5, 1);
    } else if (chatState.avatarState?.isListening) {
      return Math.min(baseOpacity * 1.2, 1);
    }
    return baseOpacity;
  }, [chatState.avatarState?.isSpeaking, chatState.avatarState?.isListening, opacity]);

  // Don't render if no positions available
  if (!positions || positions.length === 0) {
    return null;
  }

  return (
    <Points ref={pointsRef} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color={particleColor}
        size={size}
        sizeAttenuation={true}
        depthWrite={false}
        opacity={particleOpacity}
        blending={THREE.AdditiveBlending}
      />
    </Points>
  );
};

export default Particles;