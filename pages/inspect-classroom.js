/**
 * Classroom Model Inspector Page
 * Temporary page to inspect the classroom.glb structure and adjust avatar position
 */

"use client";

import React, { Suspense, useState } from "react";
import { Canvas } from "@react-three/fiber";
import {
  OrbitControls,
  PerspectiveCamera,
  Grid,
  AxesHelper,
} from "@react-three/drei";
import ClassroomInspector from "../components/debug/ClassroomInspector";
import Avatar from "../components/3d/models/Avatar";
import PositionAdjuster from "../components/debug/PositionAdjuster";

const InspectClassroom = () => {
  const [avatarConfig, setAvatarConfig] = useState({
    position: [-1.5, -1.2, -2.5],
    scale: [1.5, 1.5, 1.5],
    rotation: [0, Math.PI / 6, 0],
  });

  const handlePositionChange = (newConfig) => {
    setAvatarConfig(newConfig);
  };

  return (
    <div className="w-full h-screen bg-gray-100">
      <div className="absolute top-4 left-4 z-10 bg-white p-4 rounded-lg shadow-lg max-w-md">
        <h2 className="text-lg font-bold mb-2">Classroom Model Inspector</h2>
        <p className="text-sm text-gray-600 mb-2">
          Open browser console to see detailed model structure.
        </p>
        <p className="text-sm text-gray-600 mb-2">
          Red spheres mark object centers. Use the position adjuster to
          fine-tune avatar placement.
        </p>
        <p className="text-sm text-gray-600">
          Look for whiteboard/board objects in the console output.
        </p>
      </div>

      <PositionAdjuster
        onPositionChange={handlePositionChange}
        initialPosition={avatarConfig.position}
      />

      <Canvas
        shadows
        camera={{
          position: [5, 3, 5],
          fov: 50,
        }}
      >
        <Suspense fallback={null}>
          <PerspectiveCamera makeDefault position={[5, 3, 5]} fov={50} />

          <OrbitControls
            target={[0, 0, 0]}
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            minDistance={2}
            maxDistance={20}
          />

          {/* Lighting */}
          <ambientLight intensity={0.6} />
          <directionalLight
            position={[10, 10, 5]}
            intensity={1}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
          />

          {/* Grid and axes for reference */}
          <Grid args={[20, 20]} />
          <AxesHelper args={[2]} />

          {/* Classroom with inspector */}
          <group position={[0, -2, -2]}>
            <ClassroomInspector />
          </group>

          {/* Avatar for positioning */}
          <Avatar
            position={avatarConfig.position}
            scale={avatarConfig.scale}
            rotation={avatarConfig.rotation}
            isListening={false}
            isSpeaking={false}
            emotion="neutral"
          />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default InspectClassroom;
