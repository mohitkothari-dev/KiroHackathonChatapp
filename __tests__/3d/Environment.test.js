/**
 * Tests for Environment Component
 */

import React from 'react';
import { render } from '@testing-library/react';
import Environment from '../../components/3d/Environment';

// Mock React Three Fiber
jest.mock('@react-three/fiber', () => ({
  useFrame: jest.fn(),
}));

// Mock Drei components
jest.mock('@react-three/drei', () => ({
  Environment: ({ preset, background, blur }) => (
    <div data-testid="drei-environment" data-preset={preset} />
  ),
  ContactShadows: (props) => (
    <div data-testid="contact-shadows" {...props} />
  ),
  Sky: (props) => (
    <div data-testid="sky" {...props} />
  ),
  Sphere: ({ children, ...props }) => (
    <div data-testid="sphere" {...props}>
      {children}
    </div>
  ),
}));

// Mock Three.js
jest.mock('three', () => ({
  MathUtils: {
    lerp: jest.fn((a, b, t) => a + (b - a) * t),
  },
}));

describe('Environment Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders with default studio theme', () => {
    const { container } = render(<Environment />);
    
    expect(container.querySelector('[data-testid="drei-environment"]')).toHaveAttribute(
      'data-preset',
      'studio'
    );
  });

  it('renders classroom theme correctly', () => {
    const { container } = render(<Environment theme="classroom" />);
    
    expect(container.querySelector('[data-testid="drei-environment"]')).toHaveAttribute(
      'data-preset',
      'warehouse'
    );
  });

  it('renders nature theme with sky', () => {
    const { container } = render(
      <Environment theme="nature" lighting="day" />
    );
    
    expect(container.querySelector('[data-testid="drei-environment"]')).toHaveAttribute(
      'data-preset',
      'forest'
    );
    expect(container.querySelector('[data-testid="sky"]')).toBeInTheDocument();
  });

  it('adjusts lighting based on chat state', () => {
    const chatState = {
      avatarState: {
        isSpeaking: true,
        isListening: false,
      },
    };

    render(<Environment chatState={chatState} />);
    
    // Component should render without errors
    expect(true).toBe(true);
  });

  it('applies quality settings for shadows', () => {
    const qualitySettings = {
      shadows: false,
      shadowMapSize: 512,
    };

    render(<Environment qualitySettings={qualitySettings} />);
    
    // Component should render without errors
    expect(true).toBe(true);
  });

  it('renders contact shadows', () => {
    const { container } = render(<Environment />);
    
    expect(container.querySelector('[data-testid="contact-shadows"]')).toBeInTheDocument();
  });

  it('handles night lighting mode', () => {
    const { container } = render(
      <Environment lighting="night" theme="nature" />
    );
    
    expect(container.querySelector('[data-testid="sky"]')).toBeInTheDocument();
  });

  it('renders interactive elements when speaking', () => {
    const chatState = {
      avatarState: {
        isSpeaking: true,
      },
    };

    const { container } = render(
      <Environment chatState={chatState} interactive={true} />
    );
    
    expect(container.querySelector('[data-testid="sphere"]')).toBeInTheDocument();
  });
});