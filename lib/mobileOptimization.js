/**
 * Mobile Optimization Utilities
 * Provides performance optimizations for mobile devices
 */

// Device detection and capability assessment
export const detectDevice = () => {
  if (typeof window === 'undefined') {
    return {
      isMobile: false,
      isTablet: false,
      isDesktop: true,
      hasTouch: false,
      screenSize: 'desktop'
    };
  }

  const userAgent = navigator.userAgent || navigator.vendor || window.opera;
  const width = window.innerWidth;
  const height = window.innerHeight;
  const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  // Mobile detection
  const isMobile = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent) || 
                   (hasTouch && width < 768);

  // Tablet detection
  const isTablet = hasTouch && width >= 768 && width < 1024;

  // Desktop detection
  const isDesktop = !isMobile && !isTablet;

  // Screen size categories
  let screenSize = 'desktop';
  if (width < 640) screenSize = 'mobile';
  else if (width < 1024) screenSize = 'tablet';

  return {
    isMobile,
    isTablet,
    isDesktop,
    hasTouch,
    screenSize,
    width,
    height,
    aspectRatio: width / height,
    pixelRatio: window.devicePixelRatio || 1
  };
};

// Performance tier assessment
export const assessPerformanceTier = () => {
  const device = detectDevice();
  
  // Basic performance indicators
  const hardwareConcurrency = navigator.hardwareConcurrency || 2;
  const memory = navigator.deviceMemory || 4; // GB
  const connection = navigator.connection;
  
  let tier = 'medium';
  let score = 0;

  // CPU score (0-3 points)
  if (hardwareConcurrency >= 8) score += 3;
  else if (hardwareConcurrency >= 4) score += 2;
  else if (hardwareConcurrency >= 2) score += 1;

  // Memory score (0-3 points)
  if (memory >= 8) score += 3;
  else if (memory >= 4) score += 2;
  else if (memory >= 2) score += 1;

  // Device type penalty/bonus
  if (device.isMobile) score -= 2;
  else if (device.isTablet) score -= 1;
  else score += 1; // Desktop bonus

  // Connection quality (0-2 points)
  if (connection) {
    if (connection.effectiveType === '4g' || connection.effectiveType === '5g') score += 2;
    else if (connection.effectiveType === '3g') score += 1;
  } else {
    score += 1; // Assume decent connection if unknown
  }

  // Determine tier
  if (score >= 7) tier = 'high';
  else if (score >= 4) tier = 'medium';
  else tier = 'low';

  return {
    tier,
    score,
    hardwareConcurrency,
    memory,
    connection: connection ? connection.effectiveType : 'unknown',
    device
  };
};

// Get optimized settings based on performance tier
export const getOptimizedSettings = (performanceTier = null) => {
  const tier = performanceTier || assessPerformanceTier().tier;
  const device = detectDevice();

  const settings = {
    high: {
      particleCount: device.isMobile ? 50 : 150,
      shadowMapSize: device.isMobile ? 1024 : 2048,
      antialias: true,
      shadows: true,
      pixelRatio: Math.min(device.pixelRatio, 2),
      maxLights: 8,
      textureQuality: 'high',
      animationQuality: 'high',
      effectsEnabled: true,
      interactiveObjects: device.isMobile ? 3 : 5
    },
    medium: {
      particleCount: device.isMobile ? 30 : 100,
      shadowMapSize: device.isMobile ? 512 : 1024,
      antialias: !device.isMobile,
      shadows: !device.isMobile,
      pixelRatio: device.isMobile ? 1 : Math.min(device.pixelRatio, 1.5),
      maxLights: 6,
      textureQuality: 'medium',
      animationQuality: 'medium',
      effectsEnabled: true,
      interactiveObjects: device.isMobile ? 2 : 4
    },
    low: {
      particleCount: device.isMobile ? 15 : 50,
      shadowMapSize: 512,
      antialias: false,
      shadows: false,
      pixelRatio: 1,
      maxLights: 4,
      textureQuality: 'low',
      animationQuality: 'low',
      effectsEnabled: device.isMobile ? false : true,
      interactiveObjects: device.isMobile ? 1 : 3
    }
  };

  return settings[tier] || settings.medium;
};

// Performance monitoring
export class MobilePerformanceMonitor {
  constructor() {
    this.frameCount = 0;
    this.lastTime = performance.now();
    this.fps = 60;
    this.fpsHistory = [];
    this.memoryUsage = 0;
    this.isMonitoring = false;
    this.callbacks = [];
  }

  start() {
    if (this.isMonitoring) return;
    
    this.isMonitoring = true;
    this.monitor();
  }

  stop() {
    this.isMonitoring = false;
  }

  monitor() {
    if (!this.isMonitoring) return;

    const now = performance.now();
    const delta = now - this.lastTime;
    
    if (delta >= 1000) { // Update every second
      this.fps = Math.round((this.frameCount * 1000) / delta);
      this.fpsHistory.push(this.fps);
      
      // Keep only last 10 seconds of history
      if (this.fpsHistory.length > 10) {
        this.fpsHistory.shift();
      }

      // Memory usage (if available)
      if (performance.memory) {
        this.memoryUsage = performance.memory.usedJSHeapSize / 1048576; // MB
      }

      // Check for performance issues
      this.checkPerformance();

      this.frameCount = 0;
      this.lastTime = now;
    }

    this.frameCount++;
    requestAnimationFrame(() => this.monitor());
  }

  checkPerformance() {
    const avgFps = this.fpsHistory.reduce((a, b) => a + b, 0) / this.fpsHistory.length;
    
    let recommendation = null;

    if (avgFps < 20) {
      recommendation = {
        level: 'critical',
        message: 'Performance is very poor. Consider reducing quality settings.',
        suggestions: [
          'Disable particles',
          'Disable shadows',
          'Reduce texture quality',
          'Limit interactive objects'
        ]
      };
    } else if (avgFps < 30) {
      recommendation = {
        level: 'warning',
        message: 'Performance could be better. Consider optimizing settings.',
        suggestions: [
          'Reduce particle count',
          'Lower shadow quality',
          'Disable some effects'
        ]
      };
    }

    if (recommendation) {
      this.callbacks.forEach(callback => callback(recommendation, {
        fps: this.fps,
        avgFps,
        memoryUsage: this.memoryUsage
      }));
    }
  }

  onPerformanceIssue(callback) {
    this.callbacks.push(callback);
    return () => {
      const index = this.callbacks.indexOf(callback);
      if (index > -1) {
        this.callbacks.splice(index, 1);
      }
    };
  }

  getStats() {
    const avgFps = this.fpsHistory.reduce((a, b) => a + b, 0) / this.fpsHistory.length;
    
    return {
      currentFps: this.fps,
      averageFps: avgFps,
      memoryUsage: this.memoryUsage,
      frameCount: this.frameCount,
      isMonitoring: this.isMonitoring
    };
  }
}

// Singleton instance
let performanceMonitor = null;

export const getMobilePerformanceMonitor = () => {
  if (!performanceMonitor) {
    performanceMonitor = new MobilePerformanceMonitor();
  }
  return performanceMonitor;
};

// Utility functions for mobile optimization
export const shouldReduceEffects = () => {
  const device = detectDevice();
  const tier = assessPerformanceTier().tier;
  
  return device.isMobile && tier === 'low';
};

export const getOptimalParticleCount = (baseCount = 100) => {
  const settings = getOptimizedSettings();
  return settings.particleCount;
};

export const shouldEnableShadows = () => {
  const settings = getOptimizedSettings();
  return settings.shadows;
};

export const getOptimalPixelRatio = () => {
  const settings = getOptimizedSettings();
  return settings.pixelRatio;
};

// Touch interaction helpers
export const setupTouchOptimizations = () => {
  if (typeof window === 'undefined') return;

  // Prevent zoom on double tap
  let lastTouchEnd = 0;
  document.addEventListener('touchend', (event) => {
    const now = (new Date()).getTime();
    if (now - lastTouchEnd <= 300) {
      event.preventDefault();
    }
    lastTouchEnd = now;
  }, false);

  // Prevent context menu on long press
  document.addEventListener('contextmenu', (event) => {
    if (event.touches && event.touches.length > 0) {
      event.preventDefault();
    }
  });

  // Optimize scroll behavior
  document.addEventListener('touchmove', (event) => {
    if (event.scale !== 1) {
      event.preventDefault();
    }
  }, { passive: false });
};

export default {
  detectDevice,
  assessPerformanceTier,
  getOptimizedSettings,
  getMobilePerformanceMonitor,
  shouldReduceEffects,
  getOptimalParticleCount,
  shouldEnableShadows,
  getOptimalPixelRatio,
  setupTouchOptimizations
};