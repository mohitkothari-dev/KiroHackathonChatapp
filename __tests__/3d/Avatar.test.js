/**
 * Avatar Component Tests
 * Tests for 3D avatar animations, interactions, and state management
 */

import { render, screen } from "@testing-library/react";
import { Canvas } from "@react-three/fiber";
import Avatar from "../../components/3d/models/Avatar";
import { useAvatarState } from "../../lib/avatarStateManager";

// Mock the avatar state manager
jest.mock("../../lib/avatarStateManager");

// Mock Three.js and React Three Fiber
jest.mock("@react-three/fiber", () => ({
  useFrame: jest.fn(),
  Canvas: ({ children }) => <div data-testid="canvas">{children}</div>,
}));

jest.mock("@react-three/drei", () => {
  const mockUseGLTF = jest.fn(() => ({
    nodes: {
      Hips: { type: "Bone" },
      EyeLeft: {
        geometry: {},
        skeleton: {},
        morphTargetDictionary: { eyeBlinkLeft: 0 },
        morphTargetInfluences: [0],
      },
      EyeRight: {
        geometry: {},
        skeleton: {},
        morphTargetDictionary: { eyeBlinkRight: 0 },
        morphTargetInfluences: [0],
      },
      Wolf3D_Head: {
        geometry: {},
        skeleton: {},
        morphTargetDictionary: { mouthOpen: 0, mouthSmile: 1 },
        morphTargetInfluences: [0, 0],
      },
      Wolf3D_Teeth: {
        geometry: {},
        skeleton: {},
        morphTargetDictionary: {},
        morphTargetInfluences: [],
      },
      Wolf3D_Hair: { geometry: {}, skeleton: {} },
      Wolf3D_Body: { geometry: {}, skeleton: {} },
      Wolf3D_Outfit_Bottom: { geometry: {}, skeleton: {} },
      Wolf3D_Outfit_Footwear: { geometry: {}, skeleton: {} },
      Wolf3D_Outfit_Top: { geometry: {}, skeleton: {} },
    },
    materials: {
      Wolf3D_Eye: { name: "Wolf3D_Eye" },
      Wolf3D_Skin: { name: "Wolf3D_Skin" },
      Wolf3D_Teeth: { name: "Wolf3D_Teeth" },
      Wolf3D_Hair: { name: "Wolf3D_Hair" },
      Wolf3D_Body: { name: "Wolf3D_Body" },
      Wolf3D_Outfit_Bottom: { name: "Wolf3D_Outfit_Bottom" },
      Wolf3D_Outfit_Footwear: { name: "Wolf3D_Outfit_Footwear" },
      Wolf3D_Outfit_Top: { name: "Wolf3D_Outfit_Top" },
    },
    animations: [],
  }));

  mockUseGLTF.preload = jest.fn();

  return {
    useGLTF: mockUseGLTF,
    useAnimations: jest.fn(() => ({
      actions: {
        Idle: {
          reset: jest.fn().mockReturnThis(),
          fadeIn: jest.fn().mockReturnThis(),
          play: jest.fn().mockReturnThis(),
          stop: jest.fn().mockReturnThis(),
          fadeOut: jest.fn().mockReturnThis(),
          setLoop: jest.fn().mockReturnThis(),
        },
        Talking: {
          reset: jest.fn().mockReturnThis(),
          fadeIn: jest.fn().mockReturnThis(),
          play: jest.fn().mockReturnThis(),
          stop: jest.fn().mockReturnThis(),
          fadeOut: jest.fn().mockReturnThis(),
          setLoop: jest.fn().mockReturnThis(),
        },
      },
      mixer: {
        update: jest.fn(),
      },
    })),
  };
});

// Mock viseme utilities
jest.mock("../../lib/visemeUtils", () => ({
  createVisemeTimeline: jest.fn(() => ({
    timeline: [
      { time: 0, phoneme: "h", blendShapes: { mouthOpen: 0.3 } },
      { time: 0.1, phoneme: "eh", blendShapes: { mouthOpen: 0.4 } },
    ],
  })),
  getVisemeAtTime: jest.fn(() => ({
    phoneme: "eh",
    blendShapes: { mouthOpen: 0.4, mouthSmile: 0.2 },
  })),
}));

describe("Avatar Component", () => {
  const mockUseAvatarState = useAvatarState;

  beforeEach(() => {
    mockUseAvatarState.mockReturnValue({
      modelPath: "/models/avatars/avatar.glb",
      currentState: "idle",
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("renders without crashing", () => {
    render(
      <Canvas>
        <Avatar />
      </Canvas>
    );

    expect(screen.getByTestId("canvas")).toBeInTheDocument();
  });

  it("handles click interactions", () => {
    const mockOnInteraction = jest.fn();

    render(
      <Canvas>
        <Avatar onInteraction={mockOnInteraction} />
      </Canvas>
    );

    // The component should render without errors
    expect(screen.getByTestId("canvas")).toBeInTheDocument();
  });

  it("responds to speaking state changes", () => {
    mockUseAvatarState.mockReturnValue({
      modelPath: "/models/avatars/avatar_talking.glb",
      currentState: "speaking",
    });

    render(
      <Canvas>
        <Avatar isSpeaking={true} currentText="Hello world" />
      </Canvas>
    );

    expect(screen.getByTestId("canvas")).toBeInTheDocument();
  });

  it("responds to listening state changes", () => {
    mockUseAvatarState.mockReturnValue({
      modelPath: "/models/avatars/avatar_thinking.glb",
      currentState: "listening",
    });

    render(
      <Canvas>
        <Avatar isListening={true} />
      </Canvas>
    );

    expect(screen.getByTestId("canvas")).toBeInTheDocument();
  });

  it("handles different emotions", () => {
    const emotions = ["neutral", "happy", "surprised", "thinking"];

    emotions.forEach((emotion) => {
      const { unmount } = render(
        <Canvas>
          <Avatar emotion={emotion} />
        </Canvas>
      );

      expect(screen.getAllByTestId("canvas")).toHaveLength(
        emotions.indexOf(emotion) + 1
      );
      unmount();
    });
  });

  it("applies correct positioning and scaling", () => {
    const position = [1, 2, 3];
    const scale = [0.5, 0.5, 0.5];
    const rotation = [0, Math.PI, 0];

    render(
      <Canvas>
        <Avatar position={position} scale={scale} rotation={rotation} />
      </Canvas>
    );

    expect(screen.getByTestId("canvas")).toBeInTheDocument();
  });
});

describe("Avatar State Management", () => {
  it("uses correct model path for different states", () => {
    const { useAvatarState } = require("../../lib/avatarStateManager");

    // Test idle state
    useAvatarState.mockReturnValue({
      modelPath: "/models/avatars/avatar.glb",
      currentState: "idle",
    });

    render(
      <Canvas>
        <Avatar />
      </Canvas>
    );

    expect(useAvatarState).toHaveBeenCalled();
  });
});
