/**
 * Avatar Component with Proper GLTF JSX Components
 * Uses specific components generated for each model
 */

"use client";

import { useRef, useEffect } from "react";
import { useGLTF, useAnimations } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useAvatarState } from "../../../lib/chatStore";

// Default Avatar Component (generated from avatar.glb)
const DefaultAvatar = (props) => {
  const { nodes, materials } = useGLTF("/models/avatars/avatar.glb");

  // Debug logging for default avatar
  useEffect(() => {
    console.log("DefaultAvatar loaded:", {
      hasNodes: !!nodes,
      nodeKeys: nodes ? Object.keys(nodes) : [],
      hasMaterials: !!materials,
      materialKeys: materials ? Object.keys(materials) : [],
    });
  }, [nodes, materials]);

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

// Thinking Avatar Component (generated from avatar_thinking.glb)
const ThinkingAvatar = (props) => {
  const group = useRef();

  // Add error handling for model loading
  let gltfData;
  try {
    gltfData = useGLTF("/models/avatars/avatar_thinking.glb");
  } catch (error) {
    console.error("Failed to load avatar_thinking.glb:", error);
    return <DefaultAvatar {...props} />; // Fallback to default
  }

  const { nodes, animations } = gltfData;
  const { actions } = useAnimations(animations, group);

  // Debug logging
  useEffect(() => {
    console.log("ThinkingAvatar loaded:", {
      hasNodes: !!nodes,
      nodeKeys: nodes ? Object.keys(nodes) : [],
      hasAnimations: !!animations,
      animationCount: animations ? animations.length : 0,
      hasActions: !!actions,
      actionKeys: actions ? Object.keys(actions) : [],
    });
  }, [nodes, animations, actions]);

  // Auto-play the thinking animation
  useEffect(() => {
    if (actions && Object.keys(actions).length > 0) {
      const actionKeys = Object.keys(actions);
      const firstAction = actions[actionKeys[0]];
      if (firstAction) {
        console.log(`Playing thinking animation: ${actionKeys[0]}`);
        firstAction.reset().fadeIn(0.5).play();
        firstAction.setLoop(2); // Loop repeat
      }
    } else {
      console.warn("No actions available for ThinkingAvatar");
    }
  }, [actions]);

  // Check if nodes.Hips exists
  if (!nodes || !nodes.Hips) {
    console.error(
      "ThinkingAvatar: Missing Hips node, falling back to DefaultAvatar"
    );
    return <DefaultAvatar {...props} />;
  }

  // Enhanced debugging and multiple rendering attempts
  console.log("ThinkingAvatar Debug:", {
    hasScene: !!gltfData.scene,
    sceneChildren: gltfData.scene?.children?.length || 0,
    sceneType: gltfData.scene?.type,
    nodeKeys: Object.keys(nodes || {}),
    firstFewNodes: Object.keys(nodes || {}).slice(0, 5),
  });

  return (
    <group ref={group} {...props} dispose={null}>
      {/* Show indicator that ThinkingAvatar is active */}
      <mesh position={[0, 3, 0]}>
        <sphereGeometry args={[0.15, 8, 8]} />
        <meshBasicMaterial color="purple" />
      </mesh>

      {/* Use DefaultAvatar mesh with Mixamo thinking animation */}
      <DefaultAvatar />

      {/* Apply thinking animation to the default avatar */}
      {/* The animation is already being applied via useAnimations hook */}
    </group>
  );
};

// Talking Avatar Component (generated from avatar_talking.glb)
const TalkingAvatar = (props) => {
  const group = useRef();

  // Add error handling for model loading
  let gltfData;
  try {
    gltfData = useGLTF("/models/avatars/avatar_talking.glb");
  } catch (error) {
    console.error("Failed to load avatar_talking.glb:", error);
    return <DefaultAvatar {...props} />; // Fallback to default
  }

  const { nodes, animations } = gltfData;
  const { actions } = useAnimations(animations, group);

  // Debug logging
  useEffect(() => {
    console.log("TalkingAvatar loaded:", {
      hasNodes: !!nodes,
      nodeKeys: nodes ? Object.keys(nodes) : [],
      hasAnimations: !!animations,
      animationCount: animations ? animations.length : 0,
      hasActions: !!actions,
      actionKeys: actions ? Object.keys(actions) : [],
    });
  }, [nodes, animations, actions]);

  // Auto-play the talking animation
  useEffect(() => {
    if (actions && Object.keys(actions).length > 0) {
      const actionKeys = Object.keys(actions);
      const firstAction = actions[actionKeys[0]];
      if (firstAction) {
        console.log(`Playing talking animation: ${actionKeys[0]}`);
        firstAction.reset().fadeIn(0.5).play();
        firstAction.setLoop(2); // Loop repeat
      }
    } else {
      console.warn("No actions available for TalkingAvatar");
    }
  }, [actions]);

  // Check if nodes.Hips exists
  if (!nodes || !nodes.Hips) {
    console.error(
      "TalkingAvatar: Missing Hips node, falling back to DefaultAvatar"
    );
    return <DefaultAvatar {...props} />;
  }

  // Enhanced debugging and multiple rendering attempts
  console.log("TalkingAvatar Debug:", {
    hasScene: !!gltfData.scene,
    sceneChildren: gltfData.scene?.children?.length || 0,
    sceneType: gltfData.scene?.type,
    nodeKeys: Object.keys(nodes || {}),
    firstFewNodes: Object.keys(nodes || {}).slice(0, 5),
  });

  return (
    <group ref={group} {...props} dispose={null}>
      {/* Show indicator that TalkingAvatar is active */}
      <mesh position={[0, 3, 0]}>
        <sphereGeometry args={[0.15, 8, 8]} />
        <meshBasicMaterial color="orange" />
      </mesh>

      {/* Use DefaultAvatar mesh with Mixamo talking animation */}
      <DefaultAvatar />

      {/* Apply talking animation to the default avatar */}
      {/* The animation is already being applied via useAnimations hook */}
    </group>
  );
};

// Main Avatar Component
const Avatar = ({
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

  // Simple procedural animations for the group
  useFrame((state) => {
    if (groupRef.current) {
      // Add subtle breathing animation for idle state
      if (animation === "idle") {
        const breathingScale =
          1 + Math.sin(state.clock.elapsedTime * 1.5) * 0.015;
        groupRef.current.scale.y = breathingScale;
      } else {
        groupRef.current.scale.y = 1;
      }
    }
  });

  const handleClick = (event) => {
    event.stopPropagation();
    onInteraction(event);
  };

  // Log state changes for debugging
  useEffect(() => {
    console.log("Avatar state changed:", {
      animation,
      isListening,
      isSpeaking,
      selectedComponent:
        animation === "thinking"
          ? "ThinkingAvatar"
          : animation === "speaking"
          ? "TalkingAvatar"
          : "DefaultAvatar",
    });
  }, [animation, isListening, isSpeaking]);

  // Select the appropriate avatar component based on state
  let AvatarComponent = DefaultAvatar;

  if (animation === "thinking" || isListening) {
    AvatarComponent = ThinkingAvatar;
  } else if (animation === "speaking" || isSpeaking) {
    AvatarComponent = TalkingAvatar;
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

      {/* Visual indicator for current state - TEMPORARILY DISABLED FOR DEBUGGING */}
      {false && (isListening || isSpeaking) && (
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
    </group>
  );
};

// Preload all avatar models
useGLTF.preload("/models/avatars/avatar.glb");
useGLTF.preload("/models/avatars/avatar_thinking.glb");
useGLTF.preload("/models/avatars/avatar_talking.glb");

export default Avatar;
