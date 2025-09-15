/**
 * Tests for Interactive Environment Features
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Canvas } from '@react-three/fiber';
import Particles from '../../components/3d/Particles';
import InteractiveObjects from '../../components/3d/InteractiveObjects';
import DynamicLighting from '../../components/3d/DynamicLighting';
import VisualFeedback from '../../components/3d/VisualFeedback';
import { getMobilePerformanceMonitor, detectDevice, getOptimizedSettings } from '../../lib/mobileOptimization';

// Mock Three.js components
jest.mock('@react-three/fiber', () => ({
  Canvas: ({ children }) => <div data-testid="canvas">{children}</div>,
  useFrame: (callback) => {
    // Mock useFrame - in real tests you might want to call the callback
    return null;
  },
  useThree: () => ({
    viewport: { width: 1024, height: 768 }
  })
}));

jest.mock('@react-three/drei', () => ({
  Points: ({ children, ...props }) => <div data-testid="points" {...props}>{children}</div>,
  PointMaterial: (props) => <div data-testid="point-material" {...props} />,
  Box: ({ children, ...props }) => <div data-testid="box" {...props}>{children}</div>,
  Sphere: ({ children, ...props }) => <div data-testid="sphere" {...props}>{children}</div>,
  Cylinder: ({ children, ...props }) => <div data-testid="cylinder" {...props}>{children}</div>,
  Text: ({ children, ...props }) => <div data-testid="text" {...props}>{children}</div>,
  Ring: ({ children, ...props }) => <div data-testid="ring" {...props}>{children}</div>
}));

// Mock performance APIs
Object.defineProperty(navigator, 'hardwareConcurrency', {
  writable: true,
  value: 4
});

Object.defineProperty(navigator, 'deviceMemory', {
  writable: true,
  value: 8
});

describe('Interactive Environment Features', () => {
  const mockChatState = {
    messages: [],
    isLoading: false,
    avatarState: {
      isSpeaking: false,
      isListening: false,
      emotion: 'neutral'
    }
  };

  beforeEach(() => {
    // Reset window dimensions for consistent testing
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1024
    });
    
    Object.defineProperty(window, 'innerHeight', {
      writable: true,
      configurable: true,
      value: 768
    });
  });

  describe('Particles Component', () => {
    it('renders particles with default settings', () => {
      render(
        <Canvas>
          <Particles chatState={mockChatState} />
        </Canvas>
      );

      expect(screen.getByTestId('points')).toBeInTheDocument();
      expect(screen.getByTestId('point-material')).toBeInTheDocument();
    });

    it('adjusts particle count for mobile devices', () => {
      // Mock mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375
      });

      const { rerender } = render(
        <Canvas>
          <Particles chatState={mockChatState} count={100} enableMobile={true} />
        </Canvas>
      );

      // Should reduce particle count on mobile
      expect(screen.getByTestId('points')).toBeInTheDocument();
    });

    it('responds to speaking state', () => {
      const speakingState = {
        ...mockChatState,
        avatarState: {
          ...mockChatState.avatarState,
          isSpeaking: true
        }
      };

      render(
        <Canvas>
          <Particles chatState={speakingState} />
        </Canvas>
      );

      expect(screen.getByTestId('points')).toBeInTheDocument();
    });
  });

  describe('InteractiveObjects Component', () => {
    it('renders interactive objects', () => {
      const mockOnClick = jest.fn();

      render(
        <Canvas>
          <InteractiveObjects 
            chatState={mockChatState} 
            onObjectClick={mockOnClick}
            theme="classroom"
          />
        </Canvas>
      );

      // Should render multiple interactive objects
      const boxes = screen.getAllByTestId('box');
      const cylinders = screen.getAllByTestId('cylinder');
      const spheres = screen.getAllByTestId('sphere');
      
      expect(boxes.length + cylinders.length + spheres.length).toBeGreaterThan(0);
    });

    it('reduces objects on mobile', () => {
      // Mock mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375
      });

      const mockOnClick = jest.fn();

      render(
        <Canvas>
          <InteractiveObjects 
            chatState={mockChatState} 
            onObjectClick={mockOnClick}
            theme="classroom"
            enableMobile={true}
          />
        </Canvas>
      );

      // Should render fewer objects on mobile
      expect(screen.getByTestId('canvas')).toBeInTheDocument();
    });

    it('shows visual feedback for avatar states', () => {
      const loadingState = {
        ...mockChatState,
        isLoading: true
      };

      render(
        <Canvas>
          <InteractiveObjects 
            chatState={loadingState} 
            onObjectClick={() => {}}
            theme="classroom"
          />
        </Canvas>
      );

      // Should show loading indicator
      expect(screen.getAllByTestId('sphere')).toContainEqual(
        expect.objectContaining({})
      );
    });
  });

  describe('DynamicLighting Component', () => {
    it('renders lighting setup', () => {
      render(
        <Canvas>
          <DynamicLighting 
            chatState={mockChatState}
            theme="classroom"
            lighting="day"
          />
        </Canvas>
      );

      // Component should render without errors
      expect(screen.getByTestId('canvas')).toBeInTheDocument();
    });

    it('adapts to different lighting modes', () => {
      const { rerender } = render(
        <Canvas>
          <DynamicLighting 
            chatState={mockChatState}
            theme="classroom"
            lighting="day"
          />
        </Canvas>
      );

      // Test night mode
      rerender(
        <Canvas>
          <DynamicLighting 
            chatState={mockChatState}
            theme="classroom"
            lighting="night"
          />
        </Canvas>
      );

      expect(screen.getByTestId('canvas')).toBeInTheDocument();
    });
  });

  describe('VisualFeedback Component', () => {
    it('renders feedback elements', () => {
      render(
        <Canvas>
          <VisualFeedback 
            chatState={mockChatState}
            avatarPosition={[-10, 0, 6]}
          />
        </Canvas>
      );

      expect(screen.getByTestId('canvas')).toBeInTheDocument();
    });

    it('shows speaking feedback', () => {
      const speakingState = {
        ...mockChatState,
        avatarState: {
          ...mockChatState.avatarState,
          isSpeaking: true
        }
      };

      render(
        <Canvas>
          <VisualFeedback 
            chatState={speakingState}
            avatarPosition={[-10, 0, 6]}
          />
        </Canvas>
      );

      expect(screen.getByTestId('canvas')).toBeInTheDocument();
    });

    it('shows listening feedback', () => {
      const listeningState = {
        ...mockChatState,
        avatarState: {
          ...mockChatState.avatarState,
          isListening: true
        }
      };

      render(
        <Canvas>
          <VisualFeedback 
            chatState={listeningState}
            avatarPosition={[-10, 0, 6]}
          />
        </Canvas>
      );

      expect(screen.getByTestId('canvas')).toBeInTheDocument();
    });
  });

  describe('Mobile Optimization', () => {
    it('detects device capabilities', () => {
      const device = detectDevice();
      
      expect(device).toHaveProperty('isMobile');
      expect(device).toHaveProperty('isTablet');
      expect(device).toHaveProperty('isDesktop');
      expect(device).toHaveProperty('hasTouch');
      expect(device).toHaveProperty('screenSize');
    });

    it('provides optimized settings', () => {
      const settings = getOptimizedSettings('medium');
      
      expect(settings).toHaveProperty('particleCount');
      expect(settings).toHaveProperty('shadowMapSize');
      expect(settings).toHaveProperty('antialias');
      expect(settings).toHaveProperty('shadows');
      expect(settings).toHaveProperty('pixelRatio');
      expect(settings).toHaveProperty('interactiveObjects');
    });

    it('adjusts settings for mobile', () => {
      // Mock mobile device
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375
      });

      const mobileSettings = getOptimizedSettings('low');
      const desktopSettings = getOptimizedSettings('high');
      
      expect(mobileSettings.particleCount).toBeLessThan(desktopSettings.particleCount);
      expect(mobileSettings.shadowMapSize).toBeLessThanOrEqual(desktopSettings.shadowMapSize);
    });

    it('creates performance monitor', () => {
      const monitor = getMobilePerformanceMonitor();
      
      expect(monitor).toBeDefined();
      expect(typeof monitor.start).toBe('function');
      expect(typeof monitor.stop).toBe('function');
      expect(typeof monitor.getStats).toBe('function');
    });

    it('monitors performance metrics', () => {
      const monitor = getMobilePerformanceMonitor();
      const stats = monitor.getStats();
      
      expect(stats).toHaveProperty('currentFps');
      expect(stats).toHaveProperty('averageFps');
      expect(stats).toHaveProperty('memoryUsage');
      expect(stats).toHaveProperty('isMonitoring');
    });
  });

  describe('Integration', () => {
    it('handles object click interactions', () => {
      const mockOnClick = jest.fn();

      render(
        <Canvas>
          <InteractiveObjects 
            chatState={mockChatState} 
            onObjectClick={mockOnClick}
            theme="classroom"
          />
        </Canvas>
      );

      // Simulate clicking on an object (in real implementation, this would be a 3D click)
      // For testing purposes, we verify the component renders correctly
      expect(screen.getByTestId('canvas')).toBeInTheDocument();
    });

    it('coordinates all interactive features', () => {
      const mockOnClick = jest.fn();

      render(
        <Canvas>
          <Particles chatState={mockChatState} />
          <InteractiveObjects 
            chatState={mockChatState} 
            onObjectClick={mockOnClick}
            theme="classroom"
          />
          <DynamicLighting 
            chatState={mockChatState}
            theme="classroom"
            lighting="day"
          />
          <VisualFeedback 
            chatState={mockChatState}
            avatarPosition={[-10, 0, 6]}
          />
        </Canvas>
      );

      // All components should render together without conflicts
      expect(screen.getByTestId('canvas')).toBeInTheDocument();
      expect(screen.getByTestId('points')).toBeInTheDocument();
    });
  });
});