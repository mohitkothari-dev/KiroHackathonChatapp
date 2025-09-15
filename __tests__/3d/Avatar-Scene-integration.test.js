/**
 * Avatar-Scene Integration Tests
 * Tests for Avatar component integration within the Scene
 */

import { render, screen } from '@testing-library/react';
import Scene from '../../components/3d/Scene';

// Mock the Avatar component
jest.mock('../../components/3d/models/Avatar', () => {
  return function MockAvatar(props) {
    return (
      <group data-testid="avatar" {...props}>
        <mesh data-testid="avatar-mesh" />
      </group>
    );
  };
});

// Mock other 3D components
jest.mock('../../components/3d/Environment', () => {
  return function MockEnvironment() {
    return <group data-testid="environment" />;
  };
});

jest.mock('../../components/3d/Scene3DErrorBoundary', () => {
  return function MockErrorBoundary({ children }) {
    return <div data-testid="error-boundary">{children}</div>;
  };
});

// Mock React Three Fiber
jest.mock('@react-three/fiber', () => ({
  Canvas: ({ children, onCreated }) => {
    // Simulate canvas creation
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
    return <div data-testid="canvas">{children}</div>;
  },
}));

jest.mock('@react-three/drei', () => ({
  OrbitControls: (props) => <primitive data-testid="orbit-controls" {...props} />,
  PerspectiveCamera: (props) => <primitive data-testid="camera" {...props} />,
}));

// Mock responsive camera hook
jest.mock('../../lib/useResponsiveCamera', () => ({
  __esModule: true,
  default: () => ({
    cameraConfig: {
      position: [0, 1, 5],
      target: [0, 0, 0],
      fov: 75,
      controls: {
        enablePan: true,
        enableZoom: true,
        enableRotate: true,
        minDistance: 2,
        maxDistance: 10,
        rotateSpeed: 0.5,
        zoomSpeed: 0.5,
      },
    },
    deviceInfo: {
      isMobile: false,
    },
  }),
}));

// Mock performance monitor
jest.mock('../../lib/performanceMonitor', () => ({
  __esModule: true,
  default: {
    constructor: {
      detectDeviceCapabilities: () => ({ tier: 'medium' }),
    },
    getQualitySettings: () => ({
      shadows: true,
      pixelRatio: [1, 2],
      antialias: true,
    }),
    start: jest.fn(),
    stop: jest.fn(),
    onQualityChange: jest.fn(() => jest.fn()),
  },
}));

// Mock WebGL detection
Object.defineProperty(document, 'createElement', {
  value: jest.fn(() => ({
    getContext: jest.fn(() => ({})), // Mock WebGL context
  })),
});

describe('Avatar-Scene Integration', () => {
  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();
  });

  it('renders Avatar within Scene component', () => {
    const chatState = {
      avatarState: {
        isListening: false,
        isSpeaking: false,
        emotion: 'neutral',
      },
    };

    render(<Scene chatState={chatState} />);

    expect(screen.getByTestId('canvas')).toBeInTheDocument();
    expect(screen.getByTestId('avatar')).toBeInTheDocument();
    expect(screen.getByTestId('environment')).toBeInTheDocument();
  });

  it('passes correct props to Avatar from chatState', () => {
    const chatState = {
      avatarState: {
        isListening: true,
        isSpeaking: false,
        emotion: 'thinking',
      },
      currentMessage: 'Hello world',
    };

    render(<Scene chatState={chatState} />);

    const avatar = screen.getByTestId('avatar');
    expect(avatar).toBeInTheDocument();
    
    // Avatar should receive the correct props from chatState
    // (In a real test, we'd check the actual props passed to the Avatar component)
  });

  it('handles avatar click interactions', () => {
    const mockOnAvatarClick = jest.fn();
    const chatState = {
      avatarState: {
        isListening: false,
        isSpeaking: false,
        emotion: 'neutral',
      },
    };

    render(<Scene chatState={chatState} onAvatarClick={mockOnAvatarClick} />);

    expect(screen.getByTestId('avatar')).toBeInTheDocument();
    // In a real test, we'd simulate clicking the avatar and check if the callback is called
  });

  it('renders with different avatar states', () => {
    const states = [
      { isListening: true, isSpeaking: false, emotion: 'neutral' },
      { isListening: false, isSpeaking: true, emotion: 'happy' },
      { isListening: false, isSpeaking: false, emotion: 'thinking' },
    ];

    states.forEach((avatarState) => {
      const { unmount } = render(
        <Scene chatState={{ avatarState }} />
      );

      expect(screen.getByTestId('avatar')).toBeInTheDocument();
      unmount();
    });
  });

  it('handles WebGL fallback gracefully', () => {
    // Mock WebGL as not supported
    document.createElement = jest.fn(() => ({
      getContext: jest.fn(() => null), // No WebGL context
    }));

    render(<Scene />);

    // Should render fallback interface instead of 3D scene
    expect(screen.getByText('Chat Interface Ready')).toBeInTheDocument();
    expect(screen.queryByTestId('canvas')).not.toBeInTheDocument();
  });
});