/**
 * Single Model Avatar Component
 * Uses only avatar.glb but with different procedural animations
 * This is a fallback approach if the other model files have issues
 */

"use client";

import { useRef, useEffect, useState } from "react";
import { useGLTF, useAnimations } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAvatarState } from "../../../lib/chatStore";

const SingleModelAvatar = ({
  position = [0, 0, 0],
  scale = [1, 1, 1],
  rotation = [0, 0, 0],
  onInteraction = () => {},
  ...props
}) => {
  const gltfRef = useRef();
  const groupRef = useRef();

  // Get avatar state from store
  const avatarState = useAvatarState();
  const { isListening, isSpeaking, emotion, animation } = avatarState;

  // Load the single avatar model
  const { scene, animations } = useGLTF("/models/avatars/avatar.glb");
  const { actions } = useAnimations(animations, gltfRef);

  // Clone the scene to avoid issues with multiple instances
  const clonedScene = scene.clone();

  // Animation frame updates with different behaviors based on state
  useFrame((state) => {
    if (!groupRef.current) return;

    const time = state.clock.elapsedTime;

    // Reset transformations
    groupRef.current.rotation.set(0, 0, 0);
    groupRef.current.scale.set(1, 1, 1);

    switch (animation) {
      case "thinking":
        // Thinking animation: subtle head movements and slight scale changes
        groupRef.current.rotation.y = Math.sin(time * 2) * 0.1;
        groupRef.current.rotation.x = Math.sin(time * 1.5) * 0.05;
        const thinkingScale = 1 + Math.sin(time * 3) * 0.01;
        groupRef.current.scale.setScalar(thinkingScale);
        break;

      case "speaking":
        // Speaking animation: more dynamic movements
        groupRef.current.rotation.y = Math.sin(time * 4) * 0.08;
        groupRef.current.rotation.z = Math.sin(time * 3) * 0.03;
        const speakingScale = 1 + Math.sin(time * 6) * 0.02;
        groupRef.current.scale.y = speakingScale;
        // Add some bounce
        groupRef.current.position.y = Math.sin(time * 8) * 0.05;
        break;

      case "listening":
        // Listening animation: alert posture
        groupRef.current.rotation.z = Math.sin(time * 1.5) * 0.05;
        groupRef.current.rotation.x = -0.1; // Slight forward lean
        break;

      default:
        // Idle animation: gentle breathing
        const breathingScale = 1 + Math.sin(time * 1.5) * 0.015;
        groupRef.current.scale.y = breathingScale;
        groupRef.current.position.y = Math.sin(time * 1.2) * 0.02;
        break;
    }
  });

  const handleClick = (event) => {
    event.stopPropagation();
    onInteraction(event);
  };

  // Log state changes for debugging
  useEffect(() => {
    console.log("SingleModelAvatar state changed:", {
      animation,
      emotion,
      isListening,
      isSpeaking,
      modelPath: "/models/avatars/avatar.glb",
    });
  }, [animation, emotion, isListening, isSpeaking]);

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
          ref={gltfRef}
          object={clonedScene}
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
              animation === "thinking"
                ? "#ff6b6b"
                : animation === "speaking"
                ? "#4ecdc4"
                : "#ffd93d"
            }
            transparent
            opacity={0.8}
          />
        </mesh>
      )}

      {/* Animation state indicator */}
      {process.env.NODE_ENV === "development" && (
        <mesh position={[0, 2.5, 0]}>
          <planeGeometry args={[1.5, 0.2]} />
          <meshBasicMaterial color="black" transparent opacity={0.7} />
        </mesh>
      )}
    </group>
  );
};

// Preload the avatar model
useGLTF.preload("/models/avatars/avatar.glb");

export default SingleModelAvatar;
