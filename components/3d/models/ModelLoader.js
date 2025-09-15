/**
 * Model Loader Utility
 * Centralized loading and caching for 3D models
 */

"use client";

import { useGLTF } from "@react-three/drei";

// Model paths configuration
export const MODEL_PATHS = {
  environments: {
    classroom: "/models/classroom.glb",
    // Add more environments here when available
    // studio: "/models/studio.glb",
    // nature: "/models/nature.glb",
  },
  avatars: {
    idle: "/models/avatar.glb",
    talking: "/models/avatar_talking.glb",
    thinking: "/models/avatar_thinking.glb",
  },
  props: {
    desk: "/models/props/desk.glb",
    chair: "/models/props/chair.glb",
  },
};

/**
 * Preload all essential models
 */
export const preloadModels = () => {
  // Preload environment models
  Object.values(MODEL_PATHS.environments).forEach((path) => {
    useGLTF.preload(path);
  });

  // Preload avatar models
  Object.values(MODEL_PATHS.avatars).forEach((path) => {
    useGLTF.preload(path);
  });

  // Preload essential props
  Object.values(MODEL_PATHS.props).forEach((path) => {
    useGLTF.preload(path);
  });
};

/**
 * Model loading hook with error handling
 */
export const useModelLoader = (modelPath, fallbackPath = null) => {
  // Always call hooks at the top level
  let model = null;
  let fallbackModel = null;
  let error = null;

  try {
    model = useGLTF(modelPath);
  } catch (loadError) {
    error = loadError;
    console.warn(`Failed to load model: ${modelPath}`, loadError);
  }

  // Only try fallback if we have a fallback path and the main model failed
  if (fallbackPath && error) {
    try {
      fallbackModel = useGLTF(fallbackPath);
    } catch (fallbackError) {
      console.error(`Failed to load fallback model: ${fallbackPath}`, fallbackError);
      return { scene: null, error: fallbackError, loading: false };
    }
  }

  // Return the appropriate model
  if (model && !error) {
    return { ...model, error: null, loading: false };
  } else if (fallbackModel) {
    return { ...fallbackModel, error, loading: false };
  } else {
    return { scene: null, error: error || new Error('No model available'), loading: false };
  }
};

/**
 * Model optimization utilities
 */
export const optimizeModel = (scene, options = {}) => {
  const {
    enableShadows = true,
    envMapIntensity = 0.5,
    roughnessAdjustment = 0,
    metalnessAdjustment = 0,
  } = options;

  scene.traverse((child) => {
    if (child.isMesh) {
      // Shadow settings
      child.castShadow = enableShadows;
      child.receiveShadow = enableShadows;

      // Material enhancements
      if (child.material) {
        if (child.material.envMap) {
          child.material.envMapIntensity = envMapIntensity;
        }

        if (typeof child.material.roughness === "number") {
          child.material.roughness = Math.max(
            0,
            Math.min(1, child.material.roughness + roughnessAdjustment)
          );
        }

        if (typeof child.material.metalness === "number") {
          child.material.metalness = Math.max(
            0,
            Math.min(1, child.material.metalness + metalnessAdjustment)
          );
        }
      }

      // Geometry optimization
      if (child.geometry) {
        child.geometry.computeBoundingSphere();
        child.geometry.computeBoundingBox();
      }
    }
  });

  return scene;
};

export default {
  MODEL_PATHS,
  preloadModels,
  useModelLoader,
  optimizeModel,
};
