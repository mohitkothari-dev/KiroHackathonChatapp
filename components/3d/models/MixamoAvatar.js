/**
 * Mixamo Avatar Component
 * Specialized component for handling Mixamo-rigged models with animations
 */

"use client";

import { useRef, useEffect, useState } from "react";
import { useGLTF, useAnimations } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAvatarState } from "../../../lib/chatStore";

const MixamoAvatar = ({
  position = [0, 0, 0],
  scale = [1, 1, 1],
  rotation = [0, 0, 0],
  onInteraction = () => {},
  ...props
}) => {
  const groupRef = useRef();
  const mixerRef = useRef();
  
  // Get avatar state from store
  const avatarState = useAvatarState();
  const { isListening, isSpeaking, emotion, animation } = avatarState;

  // Load all models unconditionally
  const avatarGltf = useGLTF('/models/avatars/avatar.glb');
  const thinkingGltf = useGLTF('/models/avatars/avatar_thinking.glb');
  const talkingGltf = useGLTF('/models/avatars/avatar_talking.glb');
  
  // Select the appropriate model based on animation state
  let selectedGltf = avatarGltf;
  let selectedAnimations = [];
  
  switch (animation) {
    case 'thinking':
      if (thinkingGltf?.scene && thinkingGltf?.animations) {
        selectedGltf = thinkingGltf;
        selectedAnimations = thinkingGltf.animations;
      }
      break;
    case 'speaking':
      if (talkingGltf?.scene && talkingGltf?.animations) {
        selectedGltf = talkingGltf;
        selectedAnimations = talkingGltf.animations;
      }
      break;
    default:
      selectedGltf = avatarGltf;
      selectedAnimations = avatarGltf.animations || [];
      break;
  }

  // Use animations hook for the selected model
  const { actions, names } = useAnimations(selectedAnimations, groupRef);
  
  // Log model and animation info for debugging
  useEffect(() => {
    console.log('MixamoAvatar Debug Info:', {
      animation,
      selectedModel: selectedGltf === avatarGltf ? 'avatar.glb' : 
                   selectedGltf === thinkingGltf ? 'avatar_thinking.glb' : 
                   'avatar_talking.glb',
      hasScene: !!selectedGltf?.scene,
      animationCount: selectedAnimations.length,
      animationNames: names,
      availableActions: Object.keys(actions || {})
    });
  }, [animation, selectedGltf, selectedAnimations, names, actions, avatarGltf, thinkingGltf]);

  // Handle animation playback
  useEffect(() => {
    if (!actions || Object.keys(actions).length === 0) {
      console.log('No animations available for current model');
      return;
    }

    // Stop all current animations
    Object.values(actions).forEach(action => {
      if (action) {
        action.stop();
      }
    });

    // Play the first available animation for the current state
    const actionNames = Object.keys(actions);
    if (actionNames.length > 0) {
      const firstAction = actions[actionNames[0]];
      if (firstAction) {
        console.log(`Playing animation: ${actionNames[0]} for state: ${animation}`);
        firstAction.reset().fadeIn(0.5).play();
        
        // For thinking and speaking, loop the animation
        if (animation === 'thinking' || animation === 'speaking') {
          firstAction.setLoop(THREE.LoopRepeat);
        }
      }
    }

    // Cleanup function
    return () => {
      Object.values(actions).forEach(action => {
        if (action) {
          action.fadeOut(0.5);
        }
      });
    };
  }, [actions, animation]);

  // Update animation mixer
  useFrame((state, delta) => {
    if (mixerRef.current) {
      mixerRef.current.update(delta);
    }
  });

  // Create animation mixer when model changes
  useEffect(() => {
    if (selectedGltf?.scene && selectedAnimations.length > 0) {
      mixerRef.current = new THREE.AnimationMixer(selectedGltf.scene);
      
      return () => {
        if (mixerRef.current) {
          mixerRef.current.stopAllAction();
          mixerRef.current = null;
        }
      };
    }
  }, [selectedGltf, selectedAnimations]);

  const handleClick = (event) => {
    event.stopPropagation();
    onInteraction(event);
  };

  if (!selectedGltf || !selectedGltf.scene) {
    console.error('No valid GLTF model available');
    return null;
  }

  // Clone the scene to avoid issues with multiple instances
  const scene = selectedGltf.scene.clone();

  return (
    <group
      {...props}
      position={position}
      scale={scale}
      rotation={rotation}
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "auto";
      }}
    >
      <group ref={groupRef}>
        <primitive 
          object={scene}
          castShadow
          receiveShadow
        />
      </group>
      
      {/* Visual indicator for current state */}
      {(isListening || isSpeaking) && (
        <mesh position={[0, 2.2, 0]}>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshBasicMaterial 
            color={
              animation === 'thinking' ? "#ff6b6b" : 
              animation === 'speaking' ? "#4ecdc4" : 
              "#ffd93d"
            } 
            transparent 
            opacity={0.8}
          />
        </mesh>
      )}
      
      {/* Debug info for development */}
      {process.env.NODE_ENV === 'development' && (
        <mesh position={[0, 2.5, 0]}>
          <planeGeometry args={[2, 0.3]} />
          <meshBasicMaterial color="black" transparent opacity={0.7} />
        </mesh>
      )}
    </group>
  );
};

// Preload all avatar models
useGLTF.preload('/models/avatars/avatar.glb');
useGLTF.preload('/models/avatars/avatar_thinking.glb');
useGLTF.preload('/models/avatars/avatar_talking.glb');

export default MixamoAvatar;