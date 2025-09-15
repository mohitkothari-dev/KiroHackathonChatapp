/**
 * AudioControls Component Tests
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AudioControls from '../../components/ui/AudioControls';
import { getAudioManager } from '../../lib/audioManager';

// Mock the audio manager
jest.mock('../../lib/audioManager');

// Mock the chat store
jest.mock('../../lib/chatStore', () => ({
  useAudioState: jest.fn(() => ({
    isPlaying: false,
    volume: 0.8,
    queue: [],
    error: null
  })),
  useSetAudioVolume: jest.fn(() => jest.fn())
}));

describe('AudioControls', () => {
  let mockAudioManager;

  beforeEach(() => {
    mockAudioManager = {
      getIsPlaying: jest.fn(() => false),
      getQueueLength: jest.fn(() => 0),
      setCallbacks: jest.fn(),
      pause: jest.fn(),
      resume: jest.fn(),
      stop: jest.fn(),
      setVolume: jest.fn(),
      clearQueue: jest.fn()
    };

    getAudioManager.mockReturnValue(mockAudioManager);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('renders audio controls', () => {
    render(<AudioControls />);

    expect(screen.getByTitle('Play')).toBeInTheDocument();
    expect(screen.getByTitle('Stop')).toBeInTheDocument();
    expect(screen.getByRole('slider')).toBeInTheDocument();
  });

  test('shows play button when not playing', () => {
    mockAudioManager.getIsPlaying.mockReturnValue(false);
    
    render(<AudioControls />);

    const playButton = screen.getByTitle('Play');
    expect(playButton).toBeInTheDocument();
    expect(playButton).toBeDisabled(); // No queue
  });

  test('shows pause button when playing', async () => {
    mockAudioManager.getIsPlaying.mockReturnValue(true);
    
    render(<AudioControls />);

    await waitFor(() => {
      const pauseButton = screen.getByTitle('Pause');
      expect(pauseButton).toBeInTheDocument();
      expect(pauseButton).not.toBeDisabled();
    });
  });

  test('handles play/pause button click', async () => {
    mockAudioManager.getIsPlaying.mockReturnValue(false);
    mockAudioManager.getQueueLength.mockReturnValue(1);
    
    render(<AudioControls />);

    const playButton = screen.getByTitle('Play');
    fireEvent.click(playButton);

    expect(mockAudioManager.resume).toHaveBeenCalled();

    // Simulate playing state
    mockAudioManager.getIsPlaying.mockReturnValue(true);
    
    await waitFor(() => {
      const pauseButton = screen.getByTitle('Pause');
      fireEvent.click(pauseButton);
      expect(mockAudioManager.pause).toHaveBeenCalled();
    });
  });

  test('handles stop button click', () => {
    mockAudioManager.getIsPlaying.mockReturnValue(true);
    
    render(<AudioControls />);

    const stopButton = screen.getByTitle('Stop');
    fireEvent.click(stopButton);

    expect(mockAudioManager.stop).toHaveBeenCalled();
  });

  test('handles volume change', () => {
    const mockSetAudioVolume = jest.fn();
    require('../../lib/chatStore').useSetAudioVolume.mockReturnValue(mockSetAudioVolume);
    
    render(<AudioControls />);

    const volumeSlider = screen.getByRole('slider');
    fireEvent.change(volumeSlider, { target: { value: '0.5' } });

    expect(mockAudioManager.setVolume).toHaveBeenCalledWith(0.5);
    expect(mockSetAudioVolume).toHaveBeenCalledWith(0.5);
  });

  test('displays volume percentage', () => {
    require('../../lib/chatStore').useAudioState.mockReturnValue({
      isPlaying: false,
      volume: 0.75,
      queue: [],
      error: null
    });

    render(<AudioControls />);

    expect(screen.getByText('75%')).toBeInTheDocument();
  });

  test('shows queue information when items are queued', () => {
    mockAudioManager.getQueueLength.mockReturnValue(3);
    
    render(<AudioControls />);

    expect(screen.getByText('3 queued')).toBeInTheDocument();
    expect(screen.getByText('Clear')).toBeInTheDocument();
  });

  test('handles clear queue button', () => {
    mockAudioManager.getQueueLength.mockReturnValue(2);
    
    render(<AudioControls />);

    const clearButton = screen.getByText('Clear');
    fireEvent.click(clearButton);

    expect(mockAudioManager.clearQueue).toHaveBeenCalled();
  });

  test('shows playing status indicator', async () => {
    mockAudioManager.getIsPlaying.mockReturnValue(true);
    
    render(<AudioControls />);

    await waitFor(() => {
      expect(screen.getByText('Playing')).toBeInTheDocument();
    });
  });

  test('shows error status when there is an error', () => {
    require('../../lib/chatStore').useAudioState.mockReturnValue({
      isPlaying: false,
      volume: 0.8,
      queue: [],
      error: 'Audio playback failed'
    });

    render(<AudioControls />);

    const errorElement = screen.getByText('Error');
    expect(errorElement).toBeInTheDocument();
    expect(errorElement).toHaveAttribute('title', 'Audio playback failed');
  });

  test('disables controls when no audio is available', () => {
    mockAudioManager.getIsPlaying.mockReturnValue(false);
    mockAudioManager.getQueueLength.mockReturnValue(0);
    
    render(<AudioControls />);

    expect(screen.getByTitle('Play')).toBeDisabled();
    expect(screen.getByTitle('Stop')).toBeDisabled();
  });

  test('applies custom className', () => {
    const { container } = render(<AudioControls className="custom-class" />);
    
    expect(container.firstChild).toHaveClass('custom-class');
  });

  test('sets up audio manager callbacks on mount', () => {
    render(<AudioControls />);

    expect(mockAudioManager.setCallbacks).toHaveBeenCalledWith({
      onPlayStart: expect.any(Function),
      onPlayEnd: expect.any(Function),
      onError: expect.any(Function)
    });
  });
});