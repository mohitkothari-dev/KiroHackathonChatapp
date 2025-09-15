/**
 * Interactive Objects Component
 * Creates clickable objects in the environment that trigger conversations
 */

'use client';

import React, { useRef, useState, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text, Box, Sphere, Cylinder } from '@react-three/drei';
import * as THREE from 'three';

const InteractiveObject = ({ 
  position, 
  type = 'box', 
  color = '#60a5fa', 
  hoverColor = '#3b82f6',
  scale = [1, 1, 1],
  onClick,
  label,
  prompt,
  children
}) => {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false);

  // Hover animation
  useFrame((state) => {
    if (meshRef.current) {
      // Gentle floating animation
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2) * 0.1;
      
      // Scale animation on hover
      const targetScale = hovered ? 1.1 : 1;
      meshRef.current.scale.lerp(
        new THREE.Vector3(targetScale * scale[0], targetScale * scale[1], targetScale * scale[2]), 
        0.1
      );
      
      // Rotation animation when clicked
      if (clicked) {
        meshRef.current.rotation.y += 0.1;
      }
    }
  });

  const handleClick = (event) => {
    event.stopPropagation();
    setClicked(true);
    setTimeout(() => setClicked(false), 1000);
    
    if (onClick) {
      onClick(prompt || `Tell me about ${label || 'this object'}`);
    }
  };

  const handlePointerOver = (event) => {
    event.stopPropagation();
    setHovered(true);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = (event) => {
    event.stopPropagation();
    setHovered(false);
    document.body.style.cursor = 'auto';
  };

  const currentColor = hovered ? hoverColor : color;

  const renderGeometry = () => {
    switch (type) {
      case 'sphere':
        return <sphereGeometry args={[0.5, 16, 16]} />;
      case 'cylinder':
        return <cylinderGeometry args={[0.3, 0.3, 1, 16]} />;
      case 'box':
      default:
        return <boxGeometry args={[1, 1, 1]} />;
    }
  };

  return (
    <group position={position}>
      <mesh
        ref={meshRef}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        scale={scale}
      >
        {renderGeometry()}
        <meshStandardMaterial 
          color={currentColor} 
          transparent 
          opacity={0.8}
          emissive={hovered ? currentColor : '#000000'}
          emissiveIntensity={hovered ? 0.2 : 0}
        />
      </mesh>
      
      {/* Label */}
      {label && (
        <Text
          position={[0, 1.2, 0]}
          fontSize={0.3}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.02}
          outlineColor="#000000"
        >
          {label}
        </Text>
      )}
      
      {children}
    </group>
  );
};

const InteractiveObjects = ({ 
  chatState = {},
  onObjectClick,
  theme = 'classroom',
  enableMobile = true
}) => {
  const { viewport } = useThree();
  
  // Reduce number of objects on mobile
  const isMobile = useMemo(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < 768;
    }
    return false;
  }, []);

  const shouldShowObject = (index) => {
    if (!enableMobile && isMobile) return false;
    if (isMobile && index > 2) return false; // Show only first 3 objects on mobile
    return true;
  };

  // Classroom-specific interactive objects
  const classroomObjects = [
   
  ];

  // Visual feedback effects
  const FeedbackEffect = ({ position, active, color = '#ffffff' }) => {
    const ringRef = useRef();
    
    useFrame((state) => {
      if (ringRef.current && active) {
        ringRef.current.rotation.z += 0.05;
        const scale = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.2;
        ringRef.current.scale.setScalar(scale);
      }
    });

    if (!active) return null;

    return (
      <mesh ref={ringRef} position={position}>
        <ringGeometry args={[1, 1.2, 16]} />
        <meshBasicMaterial 
          color={color} 
          transparent 
          opacity={0.6}
          side={THREE.DoubleSide}
        />
      </mesh>
    );
  };

  return (
    <group>
      {/* Interactive Objects */}
      {classroomObjects.map((obj, index) => {
        if (!shouldShowObject(index)) return null;
        
        return (
          <InteractiveObject
            key={index}
            position={obj.position}
            type={obj.type}
            color={obj.color}
            hoverColor={obj.hoverColor}
            scale={obj.scale}
            label={obj.label}
            prompt={obj.prompt}
            onClick={onObjectClick}
          />
        );
      })}

      {/* Visual feedback for avatar speaking */}
      <FeedbackEffect
        position={[-10, 1, 6]} // Near avatar position
        active={chatState.avatarState?.isSpeaking}
        color="#10b981"
      />

      {/* Visual feedback for listening */}
      <FeedbackEffect
        position={[-10, 0.5, 6]} // Near avatar position, lower
        active={chatState.avatarState?.isListening}
        color="#f59e0b"
      />

      {/* Loading indicator */}
      {chatState.isLoading && (
        <group position={[-10, 2, 6]}>
          <Sphere args={[0.1]}>
            <meshBasicMaterial color="#8b5cf6" transparent opacity={0.8} />
          </Sphere>
          <Sphere args={[0.08]} position={[0.3, 0, 0]}>
            <meshBasicMaterial color="#8b5cf6" transparent opacity={0.6} />
          </Sphere>
          <Sphere args={[0.06]} position={[0.6, 0, 0]}>
            <meshBasicMaterial color="#8b5cf6" transparent opacity={0.4} />
          </Sphere>
        </group>
      )}
    </group>
  );
};

export default InteractiveObjects;