/**
 * VoiceRecorder Component Tests
 * Tests for voice input functionality and browser Speech Recognition API integration
 */

import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import VoiceRecorder from '../../components/ui/VoiceRecorder';

// Mock the chat store
jest.mock('../../lib/chatStore', () => ({
  useChatStore: () => ({
    startRecording: jest.fn(),
    stopRecording: jest.fn(),
    setVoiceProcessing: jest.fn(),
    setTranscription: jest.fn(),
    setVoiceError: jest.fn(),
    clearVoiceError: jest.fn(),
    updateAvatarState: jest.fn(),
    sendMessage: jest.fn()
  }),
  useVoiceState: () => ({
    isRecording: false,
    isProcessing: false,
    transcription: '',
    error: null,
    isSupported: true
  }),
  useAvatarState: () => ({
    isListening: false,
    isSpeaking: false,
    emotion: 'neutral',
    animation: 'idle'
  })
}));

// Mock Speech Recognition API
const mockSpeechRecognition = {
  start: jest.fn(),
  stop: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  onstart: null,
  onresult: null,
  onerror: null,
  onend: null,
  continuous: false,
  interimResults: false,
  lang: 'en-US'
};

const mockMediaDevices = {
  getUserMedia: jest.fn()
};

const mockAudioContext = {
  createAnalyser: jest.fn(() => ({
    fftSize: 256,
    smoothingTimeConstant: 0.8,
    frequencyBinCount: 128,
    getByteFrequencyData: jest.fn()
  })),
  createMediaStreamSource: jest.fn(() => ({
    connect: jest.fn()
  })),
  close: jest.fn()
};

// Setup global mocks
beforeAll(() => {
  global.SpeechRecognition = jest.fn(() => mockSpeechRecognition);
  global.webkitSpeechRecognition = jest.fn(() => mockSpeechRecognition);
  global.navigator.mediaDevices = mockMediaDevices;
  global.AudioContext = jest.fn(() => mockAudioContext);
  global.webkitAudioContext = jest.fn(() => mockAudioContext);
  global.URL.createObjectURL = jest.fn(() => 'mock-audio-url');
  global.URL.revokeObjectURL = jest.fn();
  
  // Mock requestAnimationFrame
  global.requestAnimationFrame = jest.fn(cb => setTimeout(cb, 16));
  global.cancelAnimationFrame = jest.fn();
});

beforeEach(() => {
  jest.clearAllMocks();
  mockMediaDevices.getUserMedia.mockResolvedValue({
    getTracks: () => [{ stop: jest.fn() }]
  });
});

describe('VoiceRecorder Component', () => {
  describe('Browser Support Detection', () => {
    test('renders recording button when browser supports speech recognition', () => {
      render(<VoiceRecorder />);
      
      const recordButton = screen.getByTitle(/start recording/i);
      expect(recordButton).toBeInTheDocument();
    });

    test('shows unsupported message when speech recognition is not available', () => {
      // Temporarily remove SpeechRecognition
      const originalSpeechRecognition = global.SpeechRecognition;
      delete global.SpeechRecognition;
      delete global.webkitSpeechRecognition;

      render(<VoiceRecorder />);
      
      expect(screen.getByText(/voice input not supported/i)).toBeInTheDocument();
      
      // Restore SpeechRecognition
      global.SpeechRecognition = originalSpeechRecognition;
    });

    test('shows unsupported message when getUserMedia is not available', () => {
      // Temporarily remove getUserMedia
      const originalGetUserMedia = global.navigator.mediaDevices.getUserMedia;
      delete global.navigator.mediaDevices.getUserMedia;

      render(<VoiceRecorder />);
      
      expect(screen.getByText(/voice input not supported/i)).toBeInTheDocument();
      
      // Restore getUserMedia
      global.navigator.mediaDevices.getUserMedia = originalGetUserMedia;
    });
  });

  describe('Recording Controls', () => {
    test('starts recording when record button is clicked', async () => {
      const onTranscription = jest.fn();
      render(<VoiceRecorder onTranscription={onTranscription} />);
      
      const recordButton = screen.getByTitle(/start recording/i);
      
      await act(async () => {
        fireEvent.click(recordButton);
      });

      expect(mockMediaDevices.getUserMedia).toHaveBeenCalledWith({
        audio: expect.objectContaining({
          sampleRate: 44100,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        })
      });
    });

    test('stops recording when stop button is clicked during recording', async () => {
      render(<VoiceRecorder />);
      
      const recordButton = screen.getByTitle(/start recording/i);
      
      // Start recording
      await act(async () => {
        fireEvent.click(recordButton);
      });

      // Simulate recognition starting
      await act(async () => {
        if (mockSpeechRecognition.onstart) {
          mockSpeechRecognition.onstart();
        }
      });

      // Should now show stop button
      const stopButton = screen.getByTitle(/stop recording/i);
      
      await act(async () => {
        fireEvent.click(stopButton);
      });

      expect(mockSpeechRecognition.stop).toHaveBeenCalled();
    });

    test('handles keyboard shortcut (Space) for toggling recording', async () => {
      render(<VoiceRecorder />);
      
      // Press space to start recording
      await act(async () => {
        fireEvent.keyDown(window, { code: 'Space' });
      });

      expect(mockMediaDevices.getUserMedia).toHaveBeenCalled();
    });

    test('ignores space key when focused on input elements', async () => {
      render(
        <div>
          <input data-testid="text-input" />
          <VoiceRecorder />
        </div>
      );
      
      const textInput = screen.getByTestId('text-input');
      textInput.focus();
      
      await act(async () => {
        fireEvent.keyDown(textInput, { code: 'Space' });
      });

      expect(mockMediaDevices.getUserMedia).not.toHaveBeenCalled();
    });
  });

  describe('Speech Recognition Results', () => {
    test('displays interim transcription results', async () => {
      const onTranscription = jest.fn();
      render(<VoiceRecorder onTranscription={onTranscription} showTranscription={true} />);
      
      // Start recording
      const recordButton = screen.getByTitle(/start recording/i);
      await act(async () => {
        fireEvent.click(recordButton);
      });

      // Simulate interim results
      const mockEvent = {
        resultIndex: 0,
        results: [{
          0: { transcript: 'Hello world', confidence: 0.8 },
          isFinal: false
        }]
      };

      await act(async () => {
        if (mockSpeechRecognition.onresult) {
          mockSpeechRecognition.onresult(mockEvent);
        }
      });

      expect(screen.getByText('Hello world')).toBeInTheDocument();
      expect(screen.getByText(/listening:/i)).toBeInTheDocument();
    });

    test('displays final transcription results with confidence', async () => {
      const onTranscription = jest.fn();
      render(<VoiceRecorder onTranscription={onTranscription} showTranscription={true} />);
      
      // Start recording
      const recordButton = screen.getByTitle(/start recording/i);
      await act(async () => {
        fireEvent.click(recordButton);
      });

      // Simulate final results
      const mockEvent = {
        resultIndex: 0,
        results: [{
          0: { transcript: 'Hello world', confidence: 0.9 },
          isFinal: true
        }]
      };

      await act(async () => {
        if (mockSpeechRecognition.onresult) {
          mockSpeechRecognition.onresult(mockEvent);
        }
      });

      expect(screen.getByText('Hello world')).toBeInTheDocument();
      expect(screen.getByText(/confidence: 90%/i)).toBeInTheDocument();
      expect(onTranscription).toHaveBeenCalledWith('Hello world');
    });

    test('accumulates multiple final results', async () => {
      const onTranscription = jest.fn();
      render(<VoiceRecorder onTranscription={onTranscription} showTranscription={true} />);
      
      // Start recording
      const recordButton = screen.getByTitle(/start recording/i);
      await act(async () => {
        fireEvent.click(recordButton);
      });

      // First result
      const mockEvent1 = {
        resultIndex: 0,
        results: [{
          0: { transcript: 'Hello ', confidence: 0.9 },
          isFinal: true
        }]
      };

      await act(async () => {
        if (mockSpeechRecognition.onresult) {
          mockSpeechRecognition.onresult(mockEvent1);
        }
      });

      // Second result
      const mockEvent2 = {
        resultIndex: 1,
        results: [
          { 0: { transcript: 'Hello ', confidence: 0.9 }, isFinal: true },
          { 0: { transcript: 'world', confidence: 0.8 }, isFinal: true }
        ]
      };

      await act(async () => {
        if (mockSpeechRecognition.onresult) {
          mockSpeechRecognition.onresult(mockEvent2);
        }
      });

      expect(screen.getByText('Hello world')).toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    test('displays error message for microphone access denied', async () => {
      mockMediaDevices.getUserMedia.mockRejectedValue(new Error('Permission denied'));
      
      render(<VoiceRecorder showTranscription={true} />);
      
      const recordButton = screen.getByTitle(/start recording/i);
      await act(async () => {
        fireEvent.click(recordButton);
      });

      await waitFor(() => {
        expect(screen.getByText(/microphone access denied/i)).toBeInTheDocument();
      });
    });

    test('displays error message for speech recognition errors', async () => {
      render(<VoiceRecorder showTranscription={true} />);
      
      // Start recording
      const recordButton = screen.getByTitle(/start recording/i);
      await act(async () => {
        fireEvent.click(recordButton);
      });

      // Simulate speech recognition error
      const mockError = { error: 'no-speech' };
      await act(async () => {
        if (mockSpeechRecognition.onerror) {
          mockSpeechRecognition.onerror(mockError);
        }
      });

      expect(screen.getByText(/no speech detected/i)).toBeInTheDocument();
    });

    test('handles different types of speech recognition errors', async () => {
      const errorCases = [
        { error: 'audio-capture', expectedText: /microphone access denied/i },
        { error: 'not-allowed', expectedText: /microphone permission denied/i },
        { error: 'network', expectedText: /network error/i },
        { error: 'service-not-allowed', expectedText: /service not available/i }
      ];

      for (const { error, expectedText } of errorCases) {
        const { unmount } = render(<VoiceRecorder showTranscription={true} />);
        
        // Start recording
        const recordButton = screen.getByTitle(/start recording/i);
        await act(async () => {
          fireEvent.click(recordButton);
        });

        // Simulate error
        await act(async () => {
          if (mockSpeechRecognition.onerror) {
            mockSpeechRecognition.onerror({ error });
          }
        });

        expect(screen.getByText(expectedText)).toBeInTheDocument();
        
        unmount();
      }
    });
  });

  describe('Transcription Actions', () => {
    test('sends transcription as message when send button is clicked', async () => {
      const mockSendMessage = jest.fn();
      jest.doMock('../../lib/chatStore', () => ({
        useChatStore: () => ({
          startRecording: jest.fn(),
          stopRecording: jest.fn(),
          setVoiceProcessing: jest.fn(),
          setTranscription: jest.fn(),
          setVoiceError: jest.fn(),
          clearVoiceError: jest.fn(),
          updateAvatarState: jest.fn(),
          sendMessage: mockSendMessage
        }),
        useVoiceState: () => ({
          isRecording: false,
          isProcessing: false,
          transcription: '',
          error: null,
          isSupported: true
        }),
        useAvatarState: () => ({
          isListening: false,
          isSpeaking: false,
          emotion: 'neutral',
          animation: 'idle'
        })
      }));

      render(<VoiceRecorder showTranscription={true} />);
      
      // Start recording and get transcription
      const recordButton = screen.getByTitle(/start recording/i);
      await act(async () => {
        fireEvent.click(recordButton);
      });

      // Simulate transcription result
      const mockEvent = {
        resultIndex: 0,
        results: [{
          0: { transcript: 'Test message', confidence: 0.9 },
          isFinal: true
        }]
      };

      await act(async () => {
        if (mockSpeechRecognition.onresult) {
          mockSpeechRecognition.onresult(mockEvent);
        }
      });

      // Stop recording
      await act(async () => {
        if (mockSpeechRecognition.onend) {
          mockSpeechRecognition.onend();
        }
      });

      // Click send button
      const sendButton = screen.getByText(/send message/i);
      await act(async () => {
        fireEvent.click(sendButton);
      });

      expect(mockSendMessage).toHaveBeenCalledWith('Test message');
    });

    test('clears transcription when clear button is clicked', async () => {
      render(<VoiceRecorder showTranscription={true} />);
      
      // Start recording and get transcription
      const recordButton = screen.getByTitle(/start recording/i);
      await act(async () => {
        fireEvent.click(recordButton);
      });

      // Simulate transcription result
      const mockEvent = {
        resultIndex: 0,
        results: [{
          0: { transcript: 'Test message', confidence: 0.9 },
          isFinal: true
        }]
      };

      await act(async () => {
        if (mockSpeechRecognition.onresult) {
          mockSpeechRecognition.onresult(mockEvent);
        }
      });

      // Stop recording
      await act(async () => {
        if (mockSpeechRecognition.onend) {
          mockSpeechRecognition.onend();
        }
      });

      expect(screen.getByText('Test message')).toBeInTheDocument();

      // Click clear button
      const clearButton = screen.getByText(/clear/i);
      await act(async () => {
        fireEvent.click(clearButton);
      });

      expect(screen.queryByText('Test message')).not.toBeInTheDocument();
    });

    test('auto-sends transcription when autoSend is enabled', async () => {
      const mockSendMessage = jest.fn();
      jest.doMock('../../lib/chatStore', () => ({
        useChatStore: () => ({
          startRecording: jest.fn(),
          stopRecording: jest.fn(),
          setVoiceProcessing: jest.fn(),
          setTranscription: jest.fn(),
          setVoiceError: jest.fn(),
          clearVoiceError: jest.fn(),
          updateAvatarState: jest.fn(),
          sendMessage: mockSendMessage
        }),
        useVoiceState: () => ({
          isRecording: false,
          isProcessing: false,
          transcription: '',
          error: null,
          isSupported: true
        }),
        useAvatarState: () => ({
          isListening: false,
          isSpeaking: false,
          emotion: 'neutral',
          animation: 'idle'
        })
      }));

      render(<VoiceRecorder autoSend={true} />);
      
      // Start recording
      const recordButton = screen.getByTitle(/start recording/i);
      await act(async () => {
        fireEvent.click(recordButton);
      });

      // Simulate transcription result
      const mockEvent = {
        resultIndex: 0,
        results: [{
          0: { transcript: 'Auto send message', confidence: 0.9 },
          isFinal: true
        }]
      };

      await act(async () => {
        if (mockSpeechRecognition.onresult) {
          mockSpeechRecognition.onresult(mockEvent);
        }
      });

      // Stop recording (should auto-send)
      await act(async () => {
        if (mockSpeechRecognition.onend) {
          mockSpeechRecognition.onend();
        }
      });

      expect(mockSendMessage).toHaveBeenCalledWith('Auto send message');
    });
  });

  describe('Component Props', () => {
    test('respects disabled prop', () => {
      render(<VoiceRecorder disabled={true} />);
      
      const recordButton = screen.getByTitle(/start recording/i);
      expect(recordButton).toBeDisabled();
    });

    test('hides transcription when showTranscription is false', async () => {
      render(<VoiceRecorder showTranscription={false} />);
      
      // Start recording
      const recordButton = screen.getByTitle(/start recording/i);
      await act(async () => {
        fireEvent.click(recordButton);
      });

      // Simulate transcription result
      const mockEvent = {
        resultIndex: 0,
        results: [{
          0: { transcript: 'Hidden message', confidence: 0.9 },
          isFinal: true
        }]
      };

      await act(async () => {
        if (mockSpeechRecognition.onresult) {
          mockSpeechRecognition.onresult(mockEvent);
        }
      });

      expect(screen.queryByText('Hidden message')).not.toBeInTheDocument();
    });

    test('applies custom className', () => {
      const { container } = render(<VoiceRecorder className="custom-class" />);
      
      expect(container.querySelector('.voice-recorder')).toHaveClass('custom-class');
    });
  });

  describe('Audio Level Visualization', () => {
    test('shows audio level indicator during recording', async () => {
      render(<VoiceRecorder />);
      
      // Start recording
      const recordButton = screen.getByTitle(/start recording/i);
      await act(async () => {
        fireEvent.click(recordButton);
      });

      // Simulate recording started
      await act(async () => {
        if (mockSpeechRecognition.onstart) {
          mockSpeechRecognition.onstart();
        }
      });

      // Should show listening indicator
      expect(screen.getByText(/listening/i)).toBeInTheDocument();
    });
  });
});