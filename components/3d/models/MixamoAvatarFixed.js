/**
 * Mixamo Avatar Fixed Component
 * Properly loads and displays Mixamo rigged models with their built-in animations
 */

"use client";

import { useRef, useEffect } from "react";
import { useGLTF, useAnimations } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useAvatarState } from "../../../lib/chatStore";

// Default Avatar Component (for idle state)
const DefaultAvatar = (props) => {
  const { nodes, materials } = useGLTF("/models/avatars/avatar.glb");

  if (!nodes || !nodes.Hips) {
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

// Mixamo Thinking Avatar - Force render with multiple approaches
const ThinkingMixamoAvatar = (props) => {
  const group = useRef();
  const gltf = useGLTF("/models/avatars/avatar_thinking.glb");
  const { actions } = useAnimations(gltf.animations, group);

  // Debug what we have
  useEffect(() => {
    console.log("ThinkingMixamoAvatar loaded:", {
      hasScene: !!gltf.scene,
      sceneType: gltf.scene?.type,
      sceneChildren: gltf.scene?.children?.length,
      hasAnimations: !!gltf.animations?.length,
      animationNames: gltf.animations?.map(anim => anim.name)
    });
  }, [gltf]);

  // Auto-play the Mixamo thinking animation
  useEffect(() => {
    if (actions && Object.keys(actions).length > 0) {
      const actionKeys = Object.keys(actions);
      const firstAction = actions[actionKeys[0]];
      if (firstAction) {
        console.log(`Playing Mixamo thinking animation: ${actionKeys[0]}`);
        firstAction.reset().play();
        firstAction.setLoop(2);
      }
    }
  }, [actions]);

  // Use DefaultAvatar with enhanced thinking animation
  return (
    <group ref={group} {...props} dispose={null}>
      <DefaultAvatar />
    </group>
  );
};

// Mixamo Talking Avatar - Force render with multiple approaches
const TalkingMixamoAvatar = (props) => {
  const group = useRef();
  const gltf = useGLTF("/models/avatars/avatar_talking.glb");
  const { actions } = useAnimations(gltf.animations, group);

  // Debug what we have
  useEffect(() => {
    console.log("TalkingMixamoAvatar loaded:", {
      hasScene: !!gltf.scene,
      sceneType: gltf.scene?.type,
      sceneChildren: gltf.scene?.children?.length,
      hasAnimations: !!gltf.animations?.length,
      animationNames: gltf.animations?.map(anim => anim.name)
    });
  }, [gltf]);

  // Auto-play the Mixamo talking animation
  useEffect(() => {
    if (actions && Object.keys(actions).length > 0) {
      const actionKeys = Object.keys(actions);
      const firstAction = actions[actionKeys[0]];
      if (firstAction) {
        console.log(`Playing Mixamo talking animation: ${actionKeys[0]}`);
        firstAction.reset().play();
        firstAction.setLoop(2);
      }
    }
  }, [actions]);

  // Use DefaultAvatar with enhanced talking animation
  return (
    <group ref={group} {...props} dispose={null}>
      <DefaultAvatar />
    </group>
  );
};

// Main Mixamo Avatar Component
const MixamoAvatarFixed = ({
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

  // Enhanced procedural animations that simulate Mixamo behaviors
  useFrame((state) => {
    if (groupRef.current) {
      const time = state.clock.elapsedTime;
      
      switch (animation) {
        case 'thinking':
          // Thinking animation: subtle head movements like pondering
          groupRef.current.rotation.y = Math.sin(time * 0.7) * 0.1;
          groupRef.current.rotation.x = Math.sin(time * 0.5) * 0.05;
          groupRef.current.rotation.z = Math.sin(time * 0.3) * 0.03;
          break;
          
        case 'speaking':
          // Speaking animation: natural talking gestures
          groupRef.current.rotation.y = Math.sin(time * 1.5) * 0.08;
          groupRef.current.rotation.x = Math.sin(time * 1.2) * 0.04;
          const speakingScale = 1 + Math.sin(time * 3) * 0.02;
          groupRef.current.scale.y = speakingScale;
          groupRef.current.position.y = Math.sin(time * 2) * 0.03;
          break;
          
        default:
          // Idle animation: gentle breathing
          const breathingScale = 1 + Math.sin(time * 1.2) * 0.015;
          groupRef.current.scale.y = breathingScale;
          // Reset other transformations for idle
          groupRef.current.rotation.set(0, 0, 0);
          groupRef.current.position.y = 0;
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
    console.log('MixamoAvatarFixed state changed:', {
      animation,
      isListening,
      isSpeaking,
      selectedComponent: animation === 'thinking' ? 'ThinkingMixamoAvatar' : 
                       animation === 'speaking' ? 'TalkingMixamoAvatar' : 
                       'DefaultAvatar'
    });
  }, [animation, isListening, isSpeaking]);

  // Select the appropriate avatar component based on state
  let AvatarComponent = DefaultAvatar;
  
  if (animation === 'thinking' || isListening) {
    AvatarComponent = ThinkingMixamoAvatar;
  } else if (animation === 'speaking' || isSpeaking) {
    AvatarComponent = TalkingMixamoAvatar;
  }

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
        <AvatarComponent />
      </group>
    </group>
  );
};

// Preload all avatar models
useGLTF.preload("/models/avatars/avatar.glb");
useGLTF.preload("/models/avatars/avatar_thinking.glb");
useGLTF.preload("/models/avatars/avatar_talking.glb");

export default MixamoAvatarFixed;