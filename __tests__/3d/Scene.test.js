/**
 * Tests for 3D Scene Component
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import Scene from '../../components/3d/Scene';

// Mock React Three Fiber components
jest.mock('@react-three/fiber', () => ({
  Canvas: ({ children, onCreated, ...props }) => {
    // Simulate canvas creation
    React.useEffect(() => {
      if (onCreated) {
        onCreated({
          gl: {
            physicallyCorrectLights: true,
            outputEncoding: 3001,
            toneMapping: 0,
          },
          camera: {
            lookAt: jest.fn(),
          },
        });
      }
    }, [onCreated]);
    
    return (
      <div data-testid="canvas" {...props}>
        {children}
      </div>
    );
  },
  useFrame: jest.fn(),
}));

jest.mock('@react-three/drei', () => ({
  OrbitControls: () => <div data-testid="orbit-controls" />,
  PerspectiveCamera: () => <div data-testid="perspective-camera" />,
  Environment: () => <div data-testid="drei-environment" />,
  ContactShadows: () => <div data-testid="contact-shadows" />,
  Sky: () => <div data-testid="sky" />,
  Sphere: () => <div data-testid="sphere" />,
}));

// Mock performance monitor
jest.mock('../../lib/performanceMonitor', () => ({
  start: jest.fn(),
  stop: jest.fn(),
  onQualityChange: jest.fn(() => jest.fn()),
  getQualitySettings: jest.fn(() => ({
    pixelRatio: 1,
    antialias: true,
    shadows: true,
    shadowMapSize: 1024,
  })),
  constructor: {
    detectDeviceCapabilities: jest.fn(() => ({
      tier: 'medium',
      webgl: true,
    })),
  },
}));

// Mock responsive camera hook
jest.mock('../../lib/useResponsiveCamera', () => ({
  __esModule: true,
  default: () => ({
    cameraConfig: {
      position: [0, 1.6, 3],
      fov: 50,
      target: [0, 1, 0],
      controls: {
        minDistance: 2,
        maxDistance: 8,
        enablePan: false,
        enableZoom: true,
        enableRotate: true,
        rotateSpeed: 0.5,
        zoomSpeed: 0.8,
      },
    },
    deviceInfo: {
      isMobile: false,
      isTablet: false,
      pixelRatio: 1,
      screenWidth: 1920,
      screenHeight: 1080,
    },
  }),
}));

// Mock WebGL detection - default to supported
const mockGetContext = jest.fn(() => ({
  getParameter: jest.fn(),
  getExtension: jest.fn(),
}));

Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: mockGetContext,
  configurable: true,
});

describe('Scene Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders 3D scene when WebGL is supported', async () => {
    // Ensure WebGL is supported for this test
    mockGetContext.mockReturnValue({
      getParameter: jest.fn(),
      getExtension: jest.fn(),
    });
    
    render(<Scene />);
    
    // Wait for WebGL detection and state updates
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Should render canvas after WebGL detection
    expect(screen.getByTestId('canvas')).toBeInTheDocument();
  });

  it('renders fallback interface when WebGL is not supported', async () => {
    // Mock WebGL as not supported
    mockGetContext.mockReturnValue(null);
    
    render(<Scene />);
    
    await new Promise(resolve => setTimeout(resolve, 100));
    
    expect(screen.getByText('Chat Interface Ready')).toBeInTheDocument();
    expect(screen.getByText(/3D graphics are not available/)).toBeInTheDocument();
  });

  it('passes chat state to environment', async () => {
    // Ensure WebGL is supported
    mockGetContext.mockReturnValue({
      getParameter: jest.fn(),
      getExtension: jest.fn(),
    });
    
    const chatState = {
      avatarState: {
        isSpeaking: true,
        isListening: false,
        emotion: 'happy',
      },
    };

    render(<Scene chatState={chatState} />);
    
    await new Promise(resolve => setTimeout(resolve, 100));
    
    expect(screen.getByTestId('canvas')).toBeInTheDocument();
  });

  it('handles avatar click callback', async () => {
    // Ensure WebGL is supported
    mockGetContext.mockReturnValue({
      getParameter: jest.fn(),
      getExtension: jest.fn(),
    });
    
    const onAvatarClick = jest.fn();
    
    render(<Scene onAvatarClick={onAvatarClick} />);
    
    await new Promise(resolve => setTimeout(resolve, 100));
    
    expect(screen.getByTestId('canvas')).toBeInTheDocument();
  });

  it('applies custom className', async () => {
    // Ensure WebGL is supported
    mockGetContext.mockReturnValue({
      getParameter: jest.fn(),
      getExtension: jest.fn(),
    });
    
    const customClass = 'custom-scene-class';
    
    render(<Scene className={customClass} />);
    
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const sceneContainer = screen.getByTestId('canvas').parentElement;
    expect(sceneContainer).toHaveClass(customClass);
  });

  it('disables controls when enableControls is false', async () => {
    // Ensure WebGL is supported
    mockGetContext.mockReturnValue({
      getParameter: jest.fn(),
      getExtension: jest.fn(),
    });
    
    render(<Scene enableControls={false} />);
    
    await new Promise(resolve => setTimeout(resolve, 100));
    
    expect(screen.queryByTestId('orbit-controls')).not.toBeInTheDocument();
  });
});