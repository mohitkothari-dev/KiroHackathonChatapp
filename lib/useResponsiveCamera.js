/**
 * Responsive Camera Hook
 * Adjusts camera settings based on screen size and device capabilities
 */

import { useState, useEffect } from "react";

const useResponsiveCamera = () => {
  const [cameraConfig, setCameraConfig] = useState({
    position: [0, 0, 5], // Better position to see both avatar and classroom
    fov: 50,
    target: [0, -1.2, -1], // Look at the center between avatar and classroom
    controls: {
      minDistance: 3,
      maxDistance: 10,
      enablePan: false,
      enableZoom: true,
      enableRotate: true,
    },
  });

  const [deviceInfo, setDeviceInfo] = useState({
    isMobile: false,
    isTablet: false,
    pixelRatio: 1,
    screenWidth: 1920,
    screenHeight: 1080,
  });

  useEffect(() => {
    const updateCameraConfig = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const pixelRatio = window.devicePixelRatio || 1;
      const isMobile = width <= 768;
      const isTablet = width > 768 && width <= 1024;

      setDeviceInfo({
        isMobile,
        isTablet,
        pixelRatio,
        screenWidth: width,
        screenHeight: height,
      });

      // Adjust camera based on screen size - pulled back for better overall view
      let newConfig = {
        position: [3, 6, 0], // Pulled back and up for better framing of larger avatar
        fov: 65, // Slightly wider FOV to capture more of the scene
        target: [-14, 3, 6], // Look at area between avatar and classroom center
        controls: {
          minDistance: 3,
          maxDistance: 15,
          enablePan: true,
          enableZoom: true,
          enableRotate: true,
          rotateSpeed: 0.5,
          zoomSpeed: 0.8,
        },
      };

      if (isMobile) {
        // Mobile optimizations
        newConfig = {
          ...newConfig,
          position: [2.5, 1.2, 7], // Further back for mobile to see larger avatar
          fov: 65, // Wider FOV for mobile
          target: [-0.3, -1.1, -1.5], // Adjusted target for mobile to see avatar
          controls: {
            ...newConfig.controls,
            minDistance: 4,
            maxDistance: 12,
            rotateSpeed: 0.3, // Slower rotation for touch
            zoomSpeed: 0.5,
            enableRotate: true, // Keep rotation for mobile
          },
        };
      } else if (isTablet) {
        // Tablet optimizations
        newConfig = {
          ...newConfig,
          position: [2.2, 1, 6.5], // Adjusted for tablet
          fov: 60,
          target: [-0.4, -1.2, -1.8], // Adjusted target for tablet to see avatar
          controls: {
            ...newConfig.controls,
            rotateSpeed: 0.4,
            zoomSpeed: 0.6,
          },
        };
      }

      // Adjust for very wide screens
      if (width > 1920) {
        newConfig.fov = Math.max(45, newConfig.fov - 5);
      }

      // Adjust for very tall screens (portrait mobile)
      if (height > width * 1.5) {
        newConfig.position[2] += 0.5; // Pull back camera
        newConfig.fov += 5; // Increase FOV
      }

      setCameraConfig(newConfig);
    };

    // Initial setup
    updateCameraConfig();

    // Listen for resize events
    window.addEventListener("resize", updateCameraConfig);
    window.addEventListener("orientationchange", updateCameraConfig);

    return () => {
      window.removeEventListener("resize", updateCameraConfig);
      window.removeEventListener("orientationchange", updateCameraConfig);
    };
  }, []);

  return {
    cameraConfig,
    deviceInfo,
  };
};

export default useResponsiveCamera;
