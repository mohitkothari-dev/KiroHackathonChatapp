/**
 * Main 3D Scene Component
 * Sets up React Three Fiber Canvas with performance optimization
 * Handles responsive camera controls and positioning
 */

"use client";

import React, { Suspense, useState, useEffect, useCallback } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera, Gltf } from "@react-three/drei";
import Environment from "./Environment";
import Scene3DErrorBoundary from "./Scene3DErrorBoundary";
import Avatar from "./models/MixamoAvatarFixed";
import ChatDisplay3D from "./ChatDisplay3D";
import useResponsiveCamera from "../../lib/useResponsiveCamera";
import performanceMonitor from "../../lib/performanceMonitor";
import { useAvatarState, useMessages } from "../../lib/chatStore";
import {
  detectDevice,
  getOptimizedSettings,
  getMobilePerformanceMonitor,
  setupTouchOptimizations,
} from "../../lib/mobileOptimization";

// Loading component for 3D scene
const SceneLoader = () => (
  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
      <p className="text-gray-600 text-sm">Loading 3D Scene...</p>
    </div>
  </div>
);

// WebGL capability detection
const detectWebGLSupport = () => {
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    return !!gl;
  } catch (e) {
    return false;
  }
};

const Scene = ({
  chatState = {},
  onAvatarClick = () => {},
  onObjectClick = () => {},
  className = "w-full h-full",
  enableControls = true,
  cameraPosition,
  cameraTarget,
}) => {
  const [webglSupported, setWebglSupported] = useState(null);
  const [sceneError, setSceneError] = useState(null);
  const [qualitySettings, setQualitySettings] = useState(null);

  // Get avatar state from store
  const avatarState = useAvatarState();
  const messages = useMessages();
  const currentMessage =
    messages.length > 0 ? messages[messages.length - 1]?.text : "";

  // Get responsive camera configuration
  const { cameraConfig, deviceInfo } = useResponsiveCamera();

  // Use provided camera settings or fall back to responsive defaults
  const finalCameraPosition = cameraPosition || cameraConfig.position;
  const finalCameraTarget = cameraTarget || cameraConfig.target;

  // Performance monitoring callback
  const handleQualityChange = useCallback((newQuality, fps, stats) => {
    const settings = performanceMonitor.getQualitySettings(newQuality);
    setQualitySettings(settings);
    console.log("Quality adjusted:", newQuality, "FPS:", fps);
  }, []);

  // Check WebGL support and initialize performance monitoring
  useEffect(() => {
    const supported = detectWebGLSupport();
    setWebglSupported(supported);

    if (!supported) {
      console.warn("WebGL not supported, falling back to 2D interface");
      return;
    }

    // Setup touch optimizations for mobile
    setupTouchOptimizations();

    // Get optimized settings based on device capabilities
    const optimizedSettings = getOptimizedSettings();
    setQualitySettings(optimizedSettings);

    // Start performance monitoring
    performanceMonitor.start();
    const unsubscribe = performanceMonitor.onQualityChange(handleQualityChange);

    // Start mobile performance monitoring
    const mobileMonitor = getMobilePerformanceMonitor();
    mobileMonitor.start();

    const mobileUnsubscribe = mobileMonitor.onPerformanceIssue(
      (recommendation, stats) => {
        console.warn("Mobile performance issue:", recommendation, stats);

        // Auto-adjust settings if performance is poor
        if (recommendation.level === "critical") {
          setQualitySettings((prev) => ({
            ...prev,
            // Don't change particleCount to avoid buffer resizing
            shadows: false,
            antialias: false,
            pixelRatio: 1,
          }));
        }
      }
    );

    return () => {
      performanceMonitor.stop();
      unsubscribe();
      mobileMonitor.stop();
      mobileUnsubscribe();
    };
  }, [handleQualityChange]);

  // Handle 3D scene errors
  const handleSceneError = (error) => {
    console.error("3D Scene Error:", error);
    setSceneError(error);
    setWebglSupported(false);
  };

  // Show loading state while checking WebGL support
  if (webglSupported === null) {
    return <SceneLoader />;
  }

  // Fallback to 2D interface if WebGL is not supported or error occurred
  if (!webglSupported || sceneError) {
    return (
      <div
        className={`${className} flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100`}
      >
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6 mx-4">
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 mb-4">
              <svg
                className="h-6 w-6 text-blue-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Chat Interface Ready
            </h3>
            <p className="text-sm text-gray-600">
              3D graphics are not available, but you can still chat with the AI
              assistant.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      <Scene3DErrorBoundary onError={handleSceneError}>
        <Canvas
          shadows={qualitySettings?.shadows !== false}
          dpr={qualitySettings?.pixelRatio || [1, 2]}
          gl={{
            antialias: qualitySettings?.antialias !== false,
            alpha: true,
            powerPreference: deviceInfo.isMobile
              ? "default"
              : "high-performance",
            stencil: false,
            depth: true,
          }}
          camera={{
            position: finalCameraPosition,
            fov: cameraConfig.fov,
            near: 0.1,
            far: 1000,
          }}
          onCreated={({ gl, camera }) => {
            // Performance optimizations
            gl.physicallyCorrectLights = true;
            gl.outputEncoding = 3001; // sRGBEncoding
            gl.toneMapping = 0; // NoToneMapping

            // Set initial camera target
            if (finalCameraTarget && Array.isArray(finalCameraTarget)) {
              camera.lookAt(...finalCameraTarget);
            }
          }}
          resize={{ scroll: false, debounce: { scroll: 50, resize: 0 } }}
        >
          <Suspense fallback={null}>
            {/* Camera with responsive controls */}
            <PerspectiveCamera
              makeDefault
              position={finalCameraPosition}
              fov={cameraConfig.fov}
              near={0.1}
              far={1000}
            />

            {/* Camera controls */}
            {enableControls && (
              <OrbitControls
                target={finalCameraTarget}
                enablePan={cameraConfig.controls.enablePan}
                enableZoom={cameraConfig.controls.enableZoom}
                enableRotate={cameraConfig.controls.enableRotate}
                minDistance={cameraConfig.controls.minDistance}
                maxDistance={cameraConfig.controls.maxDistance}
                minPolarAngle={Math.PI / 8} // 22.5 degrees - allow looking down more
                maxPolarAngle={Math.PI / 1.5} // 120 degrees - allow looking up more
                enableDamping={true}
                dampingFactor={0.05}
                rotateSpeed={cameraConfig.controls.rotateSpeed || 0.5}
                zoomSpeed={cameraConfig.controls.zoomSpeed || 0.8}
                panSpeed={0.8}
                autoRotate={false}
                autoRotateSpeed={0.5}
              />
            )}

            {/* Environment and lighting */}
            <Environment
              chatState={chatState}
              qualitySettings={qualitySettings}
              theme={chatState.theme || "classroom"}
              lighting={chatState.lighting || "day"}
              onObjectClick={onObjectClick}
            />

            {/* Classroom Model using Gltf component */}
            <Gltf
              src="/models/environments/classroom.glb"
              position={[0, 0, 0]}
              scale={[1, 1, 1]}
              rotation={[0, 0, 0]}
              castShadow
              receiveShadow
            />

            {/* Avatar component - positioned beside whiteboard */}
            {/* Assuming whiteboard is at the front of classroom, avatar positioned to the side */}
            <Avatar
              position={[-10, 0, 7.5]} // Adjusted position for better framing with pulled back camera
              scale={[3.5, 3.5, 3.5]} // Scaled up to 3x for maximum visibility
              rotation={[0, 90, 0]} // Slight rotation to face the room
              onInteraction={onAvatarClick}
            />

            {/* Chat Display in 3D space */}
            <ChatDisplay3D
              messages={messages}
              position={[-15, 6.7, 1]} // Same X and Z as avatar, but higher Y position
              rotation={[0, Math.PI / 2, 0]} // Slight rotation for better visibility
              scale={1} // Much larger scale - 7.5x bigger for better visibility
              isTyping={chatState.isLoading}
            />

            {/* Debug helpers - remove these after positioning is finalized */}
            {process.env.NODE_ENV === "development" && (
              <>
                {/* Reference markers for positioning */}
                <mesh position={[0, -2, -2]}>
                  <sphereGeometry args={[0.1]} />
                  <meshBasicMaterial color="blue" />
                </mesh>
                <mesh position={[-1.2, -0.8, -2.2]}>
                  <sphereGeometry args={[0.1]} />
                  <meshBasicMaterial color="red" />
                </mesh>
                {/* Grid helper at classroom level */}
                <gridHelper args={[10, 10]} position={[0, -2, -2]} />
              </>
            )}
          </Suspense>
        </Canvas>
      </Scene3DErrorBoundary>
    </div>
  );
};

export default Scene;
