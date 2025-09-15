/**
 * Performance Monitor for 3D Scene
 * Monitors FPS and adjusts quality settings automatically
 */

class PerformanceMonitor {
  constructor() {
    this.fps = 60;
    this.frameCount = 0;
    this.lastTime = performance.now();
    this.fpsHistory = [];
    this.maxHistoryLength = 60; // Track last 60 frames
    this.qualityLevel = 'high'; // 'low', 'medium', 'high'
    this.callbacks = [];
    this.isMonitoring = false;
  }

  start() {
    if (this.isMonitoring) return;
    this.isMonitoring = true;
    this.lastTime = performance.now();
    this.frameCount = 0;
    this.fpsHistory = [];
    this.monitor();
  }

  stop() {
    this.isMonitoring = false;
  }

  monitor = () => {
    if (!this.isMonitoring) return;

    const currentTime = performance.now();
    const deltaTime = currentTime - this.lastTime;
    
    this.frameCount++;

    // Calculate FPS every second
    if (deltaTime >= 1000) {
      this.fps = Math.round((this.frameCount * 1000) / deltaTime);
      this.fpsHistory.push(this.fps);
      
      // Keep history within limits
      if (this.fpsHistory.length > this.maxHistoryLength) {
        this.fpsHistory.shift();
      }

      // Check if quality adjustment is needed
      this.checkPerformance();

      // Reset counters
      this.frameCount = 0;
      this.lastTime = currentTime;
    }

    requestAnimationFrame(this.monitor);
  };

  checkPerformance() {
    if (this.fpsHistory.length < 5) return; // Need some history

    const averageFPS = this.fpsHistory.reduce((sum, fps) => sum + fps, 0) / this.fpsHistory.length;
    const minFPS = Math.min(...this.fpsHistory.slice(-10)); // Last 10 frames

    let newQualityLevel = this.qualityLevel;

    // Adjust quality based on performance
    if (minFPS < 20 && this.qualityLevel !== 'low') {
      newQualityLevel = 'low';
    } else if (minFPS < 30 && averageFPS < 35 && this.qualityLevel === 'high') {
      newQualityLevel = 'medium';
    } else if (minFPS > 45 && averageFPS > 50 && this.qualityLevel === 'low') {
      newQualityLevel = 'medium';
    } else if (minFPS > 55 && averageFPS > 58 && this.qualityLevel === 'medium') {
      newQualityLevel = 'high';
    }

    if (newQualityLevel !== this.qualityLevel) {
      this.qualityLevel = newQualityLevel;
      this.notifyQualityChange(newQualityLevel);
    }
  }

  notifyQualityChange(newQuality) {
    console.log(`Performance: Adjusting quality to ${newQuality} (FPS: ${this.fps})`);
    this.callbacks.forEach(callback => {
      try {
        callback(newQuality, this.fps, this.getPerformanceStats());
      } catch (error) {
        console.error('Error in performance callback:', error);
      }
    });
  }

  onQualityChange(callback) {
    this.callbacks.push(callback);
    return () => {
      const index = this.callbacks.indexOf(callback);
      if (index > -1) {
        this.callbacks.splice(index, 1);
      }
    };
  }

  getPerformanceStats() {
    const averageFPS = this.fpsHistory.length > 0 
      ? this.fpsHistory.reduce((sum, fps) => sum + fps, 0) / this.fpsHistory.length 
      : this.fps;
    
    const minFPS = this.fpsHistory.length > 0 ? Math.min(...this.fpsHistory) : this.fps;
    const maxFPS = this.fpsHistory.length > 0 ? Math.max(...this.fpsHistory) : this.fps;

    return {
      currentFPS: this.fps,
      averageFPS: Math.round(averageFPS),
      minFPS,
      maxFPS,
      qualityLevel: this.qualityLevel,
      frameCount: this.frameCount,
      historyLength: this.fpsHistory.length,
    };
  }

  getQualitySettings(quality = this.qualityLevel) {
    const settings = {
      low: {
        pixelRatio: Math.min(1, window.devicePixelRatio || 1),
        antialias: false,
        shadows: false,
        shadowMapSize: 512,
        maxLights: 2,
        particleCount: 10,
        animationQuality: 'low',
        textureQuality: 'low',
      },
      medium: {
        pixelRatio: Math.min(1.5, window.devicePixelRatio || 1),
        antialias: true,
        shadows: true,
        shadowMapSize: 1024,
        maxLights: 4,
        particleCount: 25,
        animationQuality: 'medium',
        textureQuality: 'medium',
      },
      high: {
        pixelRatio: Math.min(2, window.devicePixelRatio || 1),
        antialias: true,
        shadows: true,
        shadowMapSize: 2048,
        maxLights: 6,
        particleCount: 50,
        animationQuality: 'high',
        textureQuality: 'high',
      },
    };

    return settings[quality] || settings.medium;
  }

  // Static method to detect device capabilities
  static detectDeviceCapabilities() {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    
    if (!gl) {
      return { tier: 'low', webgl: false };
    }

    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : '';
    
    // Basic device tier detection
    let tier = 'medium';
    
    // Mobile devices
    if (/Mobile|Android|iPhone|iPad/.test(navigator.userAgent)) {
      tier = 'low';
      
      // Higher-end mobile devices
      if (/iPhone (1[2-9]|[2-9]\d)/.test(navigator.userAgent) || 
          /iPad.*OS (1[4-9]|[2-9]\d)/.test(navigator.userAgent)) {
        tier = 'medium';
      }
    } else {
      // Desktop - check for dedicated GPU indicators
      if (renderer.includes('NVIDIA') || renderer.includes('AMD') || renderer.includes('Radeon')) {
        tier = 'high';
      }
    }

    return {
      tier,
      webgl: true,
      renderer,
      maxTextureSize: gl.getParameter(gl.MAX_TEXTURE_SIZE),
      maxViewportDims: gl.getParameter(gl.MAX_VIEWPORT_DIMS),
    };
  }
}

// Singleton instance
const performanceMonitor = new PerformanceMonitor();

export default performanceMonitor;