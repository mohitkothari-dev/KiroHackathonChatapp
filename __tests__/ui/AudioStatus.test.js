/**
 * AudioStatus Component Tests
 */

import React from 'react';
import { render, screen, waitFor, act } from '@testing-library/react';
import AudioStatus from '../../components/ui/AudioStatus';
import { getAudioManager } from '../../lib/audioManager';

// Mock the audio manager
jest.mock('../../lib/audioManager');

// Mock the chat store
jest.mock('../../lib/chatStore', () => ({
  useAudioState: jest.fn(() => ({
    isPlaying: false,
    queue: [],
    error: null
  }))
}));

describe('AudioStatus', () => {
  let mockAudioManager;

  beforeEach(() => {
    mockAudioManager = {
      getCurrentProgress: jest.fn(() => ({ currentTime: 0, duration: 0, progress: 0 })),
      getLoadingState: jest.fn(() => ({ isLoading: false, canPlay: false, buffered: 0 })),
      getIsPlaying: jest.fn(() => false),
      setCallbacks: jest.fn()
    };

    getAudioManager.mockReturnValue(mockAudioManager);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('does not render when nothing is happening', () => {
    const { container } = render(<AudioStatus />);
    expect(container.firstChild).toBeNull();
  });

  test('renders when audio is playing', async () => {
    mockAudioManager.getIsPlaying.mockReturnValue(true);
    mockAudioManager.getCurrentProgress.mockReturnValue({
      currentTime: 30,
      duration: 60,
      progress: 0.5
    });

    render(<AudioStatus />);

    await waitFor(() => {
      expect(screen.getByText('Playing')).toBeInTheDocument();
    });
  });

  test('renders when audio is loading', async () => {
    mockAudioManager.getLoadingState.mockReturnValue({
      isLoading: true,
      canPlay: false,
      buffered: 0.3
    });

    render(<AudioStatus />);

    await waitFor(() => {
      expect(screen.getByText('Loading audio...')).toBeInTheDocument();
    });
  });

  test('renders when items are queued', () => {
    require('../../lib/chatStore').useAudioState.mockReturnValue({
      isPlaying: false,
      queue: ['url1', 'url2'],
      error: null
    });

    render(<AudioStatus />);

    expect(screen.getByText('Queued')).toBeInTheDocument();
  });

  test('displays progress bar with correct values', async () => {
    mockAudioManager.getIsPlaying.mockReturnValue(true);
    mockAudioManager.getCurrentProgress.mockReturnValue({
      currentTime: 45,
      duration: 90,
      progress: 0.5
    });
    mockAudioManager.getLoadingState.mockReturnValue({
      isLoading: false,
      canPlay: true,
      buffered: 0.8
    });

    render(<AudioStatus />);

    await waitFor(() => {
      expect(screen.getByText('0:45')).toBeInTheDocument();
      expect(screen.getByText('1:30')).toBeInTheDocument();
    });
  });

  test('formats time correctly', async () => {
    mockAudioManager.getIsPlaying.mockReturnValue(true);
    mockAudioManager.getCurrentProgress.mockReturnValue({
      currentTime: 125, // 2:05
      duration: 3665, // 61:05
      progress: 0.034
    });

    render(<AudioStatus />);

    await waitFor(() => {
      expect(screen.getByText('2:05')).toBeInTheDocument();
      expect(screen.getByText('61:05')).toBeInTheDocument();
    });
  });

  test('handles invalid time values', async () => {
    mockAudioManager.getIsPlaying.mockReturnValue(true);
    mockAudioManager.getCurrentProgress.mockReturnValue({
      currentTime: NaN,
      duration: null,
      progress: 0
    });

    render(<AudioStatus />);

    await waitFor(() => {
      expect(screen.getByText('Playing')).toBeInTheDocument();
    });
    
    // The component should handle invalid time values gracefully
    // Since duration is null/NaN, no progress bar should be shown
    expect(screen.queryByText('0:00')).not.toBeInTheDocument();
  });

  test('shows queue count when items are queued', () => {
    require('../../lib/chatStore').useAudioState.mockReturnValue({
      isPlaying: false,
      queue: ['url1', 'url2', 'url3'],
      error: null
    });

    render(<AudioStatus />);

    expect(screen.getByText('+3')).toBeInTheDocument();
  });

  test('displays error status', () => {
    require('../../lib/chatStore').useAudioState.mockReturnValue({
      isPlaying: false,
      queue: ['url1'], // Need queue to make component render
      error: 'Network connection failed'
    });

    render(<AudioStatus />);

    const errorElement = screen.getByText('Error');
    expect(errorElement).toBeInTheDocument();
    expect(errorElement.parentElement).toHaveAttribute('title', 'Network connection failed');
  });

  test('shows loading spinner when audio is loading', async () => {
    mockAudioManager.getLoadingState.mockReturnValue({
      isLoading: true,
      canPlay: false,
      buffered: 0
    });

    render(<AudioStatus />);

    await waitFor(() => {
      const spinner = document.querySelector('.animate-spin');
      expect(spinner).toBeInTheDocument();
    });
  });

  test('shows animated bars when playing', async () => {
    mockAudioManager.getIsPlaying.mockReturnValue(true);

    render(<AudioStatus />);

    await waitFor(() => {
      const animatedBars = document.querySelectorAll('.animate-pulse');
      expect(animatedBars).toHaveLength(3);
    });
  });

  test('applies custom className', () => {
    mockAudioManager.getIsPlaying.mockReturnValue(true);
    
    const { container } = render(<AudioStatus className="custom-class" />);
    
    expect(container.firstChild).toHaveClass('custom-class');
  });

  test('sets up audio manager callbacks on mount', () => {
    render(<AudioStatus />);

    expect(mockAudioManager.setCallbacks).toHaveBeenCalledWith({
      onPlayStart: expect.any(Function),
      onPlayEnd: expect.any(Function),
      onError: expect.any(Function),
      onTimeUpdate: expect.any(Function)
    });
  });

  test('updates status periodically', async () => {
    jest.useFakeTimers();
    
    render(<AudioStatus />);

    // Fast-forward time wrapped in act
    act(() => {
      jest.advanceTimersByTime(200);
    });

    expect(mockAudioManager.getCurrentProgress).toHaveBeenCalled();
    expect(mockAudioManager.getLoadingState).toHaveBeenCalled();
    expect(mockAudioManager.getIsPlaying).toHaveBeenCalled();

    jest.useRealTimers();
  });

  test('cleans up interval on unmount', () => {
    jest.useFakeTimers();
    const clearIntervalSpy = jest.spyOn(global, 'clearInterval');
    
    const { unmount } = render(<AudioStatus />);
    unmount();

    expect(clearIntervalSpy).toHaveBeenCalled();
    
    jest.useRealTimers();
    clearIntervalSpy.mockRestore();
  });
});