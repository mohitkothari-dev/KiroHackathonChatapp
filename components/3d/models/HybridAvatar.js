/**
 * Hybrid Avatar Component
 * Uses DefaultAvatar mesh with enhanced procedural animations
 * This solves the issue where Mixamo models have animations but no visible mesh
 */

"use client";

import { useRef, useEffect } from "react";
import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useAvatarState } from "../../../lib/chatStore";

// Default Avatar Component (the visible mesh)
const DefaultAvatarMesh = (props) => {
  const { nodes, materials } = useGLTF("/models/avatars/avatar.glb");

  if (!nodes || !nodes.Hips) {
    console.error("DefaultAvatar: Missing nodes or Hips");
    return null;
  }

  return (
    <group {...props} dispose={null}>
      <primitive object={nodes.Hips} />
      <skinnedMesh
        name="EyeLeft"
        geometry={nodes.EyeLeft.geometry}
        material={materials.Wolf3D_Eye}
        skeleton={nodes.EyeLeft.skeleton}
        morphTargetDictionary={nodes.EyeLeft.morphTargetDictionary}
        morphTargetInfluences={nodes.EyeLeft.morphTargetInfluences}
      />
      <skinnedMesh
        name="EyeRight"
        geometry={nodes.EyeRight.geometry}
        material={materials.Wolf3D_Eye}
        skeleton={nodes.EyeRight.skeleton}
        morphTargetDictionary={nodes.EyeRight.morphTargetDictionary}
        morphTargetInfluences={nodes.EyeRight.morphTargetInfluences}
      />
      <skinnedMesh
        name="Wolf3D_Head"
        geometry={nodes.Wolf3D_Head.geometry}
        material={materials.Wolf3D_Skin}
        skeleton={nodes.Wolf3D_Head.skeleton}
        morphTargetDictionary={nodes.Wolf3D_Head.morphTargetDictionary}
        morphTargetInfluences={nodes.Wolf3D_Head.morphTargetInfluences}
      />
      <skinnedMesh
        name="Wolf3D_Teeth"
        geometry={nodes.Wolf3D_Teeth.geometry}
        material={materials.Wolf3D_Teeth}
        skeleton={nodes.Wolf3D_Teeth.skeleton}
        morphTargetDictionary={nodes.Wolf3D_Teeth.morphTargetDictionary}
        morphTargetInfluences={nodes.Wolf3D_Teeth.morphTargetInfluences}
      />
      <skinnedMesh
        geometry={nodes.Wolf3D_Hair.geometry}
        material={materials.Wolf3D_Hair}
        skeleton={nodes.Wolf3D_Hair.skeleton}
      />
      <skinnedMesh
        geometry={nodes.Wolf3D_Body.geometry}
        material={materials.Wolf3D_Body}
        skeleton={nodes.Wolf3D_Body.skeleton}
      />
      <skinnedMesh
        geometry={nodes.Wolf3D_Outfit_Bottom.geometry}
        material={materials.Wolf3D_Outfit_Bottom}
        skeleton={nodes.Wolf3D_Outfit_Bottom.skeleton}
      />
      <skinnedMesh
        geometry={nodes.Wolf3D_Outfit_Footwear.geometry}
        material={materials.Wolf3D_Outfit_Footwear}
        skeleton={nodes.Wolf3D_Outfit_Footwear.skeleton}
      />
      <skinnedMesh
        geometry={nodes.Wolf3D_Outfit_Top.geometry}
        material={materials.Wolf3D_Outfit_Top}
        skeleton={nodes.Wolf3D_Outfit_Top.skeleton}
      />
    </group>
  );
};

// Main Hybrid Avatar Component
const HybridAvatar = ({
  position = [0, 0, 0],
  scale = [1, 1, 1],
  rotation = [0, 0, 0],
  onInteraction = () => {},
  ...props
}) => {
  const groupRef = useRef();
  
  // Get avatar state from store
  const avatarState = useAvatarState();
  const { isListening, isSpeaking, animation } = avatarState;

  // Smooth, natural animations based on state
  useFrame((state) => {
    if (groupRef.current) {
      const time = state.clock.elapsedTime;
      
      switch (animation) {
        case 'thinking':
          // Subtle thinking animation: gentle head tilt and slight sway
          groupRef.current.rotation.y = Math.sin(time * 0.8) * 0.05;
          groupRef.current.rotation.x = Math.sin(time * 0.6) * 0.03;
          groupRef.current.rotation.z = Math.sin(time * 0.4) * 0.02;
          break;
          
        case 'speaking':
          // Speaking animation: more dynamic but still natural
          groupRef.current.rotation.y = Math.sin(time * 1.2) * 0.08;
          groupRef.current.rotation.x = Math.sin(time * 1.0) * 0.04;
          const speakingScale = 1 + Math.sin(time * 2.5) * 0.015;
          groupRef.current.scale.y = speakingScale;
          break;
          
        default:
          // Idle animation: very gentle breathing
          const breathingScale = 1 + Math.sin(time * 1.2) * 0.01;
          groupRef.current.scale.y = breathingScale;
          // Reset rotations for idle
          groupRef.current.rotation.y = 0;
          groupRef.current.rotation.x = 0;
          groupRef.current.rotation.z = 0;
          break;
      }
    }
  });

  const handleClick = (event) => {
    event.stopPropagation();
    onInteraction(event);
  };

  // Log state changes for debugging
  useEffect(() => {
    console.log('HybridAvatar state changed:', {
      animation,
      isListening,
      isSpeaking,
      animationType: animation === 'thinking' ? 'Enhanced Thinking' : 
                   animation === 'speaking' ? 'Enhanced Speaking' : 
                   'Gentle Breathing'
    });
  }, [animation, isListening, isSpeaking]);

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
        <DefaultAvatarMesh />
      </group>
      
      {/* Visual indicators removed for clean appearance */}
    </group>
  );
};

// Preload the avatar model
useGLTF.preload("/models/avatars/avatar.glb");

export default HybridAvatar;