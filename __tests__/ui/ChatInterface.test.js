import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ChatInterface from '../../components/ui/ChatInterface';
import { useChatStore } from '../../lib/chatStore';

// Mock the chat store
jest.mock('../../lib/chatStore', () => ({
  useChatStore: jest.fn(),
  useMessages: jest.fn(),
  useIsLoading: jest.fn(),
}));

// Mock date-fns
jest.mock('date-fns', () => ({
  formatDistanceToNow: jest.fn(() => '2 minutes ago'),
}));

describe('ChatInterface Component', () => {
  const mockSendMessage = jest.fn();
  const mockSetCurrentInput = jest.fn();
  const mockClearMessages = jest.fn();
  const mockCanSendMessage = jest.fn();

  const defaultStoreState = {
    sendMessage: mockSendMessage,
    setCurrentInput: mockSetCurrentInput,
    clearMessages: mockClearMessages,
    canSendMessage: mockCanSendMessage,
    currentInput: '',
  };

  const defaultMessages = [
    {
      id: '1',
      text: 'Hello, how can I help you?',
      sender: 'ai',
      timestamp: new Date('2023-01-01T10:00:00Z'),
    },
    {
      id: '2',
      text: 'I need help with my project',
      sender: 'user',
      timestamp: new Date('2023-01-01T10:01:00Z'),
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup default mocks
    require('../../lib/chatStore').useMessages.mockReturnValue(defaultMessages);
    require('../../lib/chatStore').useIsLoading.mockReturnValue(false);
    require('../../lib/chatStore').useChatStore.mockReturnValue(defaultStoreState);
    
    mockCanSendMessage.mockReturnValue(true);
  });

  describe('Message Display', () => {
    test('renders chat interface with messages', () => {
      render(<ChatInterface />);
      
      expect(screen.getByText('AI Assistant')).toBeInTheDocument();
      expect(screen.getByText('Hello, how can I help you?')).toBeInTheDocument();
      expect(screen.getByText('I need help with my project')).toBeInTheDocument();
    });

    test('displays welcome message when no messages exist', () => {
      require('../../lib/chatStore').useMessages.mockReturnValue([]);
      
      render(<ChatInterface />);
      
      expect(screen.getByText('Welcome to AI Chat!')).toBeInTheDocument();
      expect(screen.getByText(/Start a conversation by typing a message below/)).toBeInTheDocument();
    });

    test('shows typing indicator when loading', () => {
      require('../../lib/chatStore').useIsLoading.mockReturnValue(true);
      
      render(<ChatInterface />);
      
      expect(screen.getByText('Typing...')).toBeInTheDocument();
      expect(screen.getByText('AI is typing...')).toBeInTheDocument();
    });

    test('displays online status when not loading', () => {
      render(<ChatInterface />);
      
      expect(screen.getByText('Online')).toBeInTheDocument();
    });
  });

  describe('Text Input and Send Button', () => {
    test('renders text input with placeholder', () => {
      render(<ChatInterface />);
      
      const textInput = screen.getByPlaceholderText(/Type your message/);
      expect(textInput).toBeInTheDocument();
      expect(textInput).toHaveAttribute('rows', '1');
    });

    test('renders send button', () => {
      render(<ChatInterface />);
      
      const sendButton = screen.getByTitle('Send message (Enter)');
      expect(sendButton).toBeInTheDocument();
    });

    test('updates input value when typing', () => {
      render(<ChatInterface />);
      
      const textInput = screen.getByPlaceholderText(/Type your message/);
      
      fireEvent.change(textInput, { target: { value: 'Hello world' } });
      
      expect(mockSetCurrentInput).toHaveBeenCalledWith('Hello world');
    });

    test('sends message when send button is clicked', () => {
      render(<ChatInterface />);
      
      const textInput = screen.getByPlaceholderText(/Type your message/);
      const sendButton = screen.getByTitle('Send message (Enter)');
      
      fireEvent.change(textInput, { target: { value: 'Test message' } });
      fireEvent.click(sendButton);
      
      expect(mockSendMessage).toHaveBeenCalledWith('Test message');
    });

    test('disables send button when cannot send message', () => {
      mockCanSendMessage.mockReturnValue(false);
      
      render(<ChatInterface />);
      
      const sendButton = screen.getByTitle('Send message (Enter)');
      expect(sendButton).toBeDisabled();
    });

    test('disables input when loading', () => {
      require('../../lib/chatStore').useIsLoading.mockReturnValue(true);
      
      render(<ChatInterface />);
      
      const textInput = screen.getByPlaceholderText(/Type your message/);
      expect(textInput).toBeDisabled();
    });
  });

  describe('Keyboard Shortcuts', () => {
    test('sends message on Enter key press', () => {
      render(<ChatInterface />);
      
      const textInput = screen.getByPlaceholderText(/Type your message/);
      
      fireEvent.change(textInput, { target: { value: 'Test message' } });
      fireEvent.keyDown(textInput, { key: 'Enter', code: 'Enter' });
      
      expect(mockSendMessage).toHaveBeenCalledWith('Test message');
    });

    test('does not send message on Shift+Enter (allows new line)', () => {
      render(<ChatInterface />);
      
      const textInput = screen.getByPlaceholderText(/Type your message/);
      
      fireEvent.change(textInput, { target: { value: 'Test message' } });
      fireEvent.keyDown(textInput, { key: 'Enter', code: 'Enter', shiftKey: true });
      
      expect(mockSendMessage).not.toHaveBeenCalled();
    });

    test('focuses input on Escape key', () => {
      render(<ChatInterface />);
      
      const textInput = screen.getByPlaceholderText(/Type your message/);
      
      fireEvent.keyDown(textInput, { key: 'Escape', code: 'Escape' });
      
      expect(textInput).toHaveFocus();
    });

    test('clears chat on Ctrl+K', () => {
      // Mock window.confirm to return true
      window.confirm = jest.fn(() => true);
      
      render(<ChatInterface />);
      
      fireEvent.keyDown(window, { key: 'k', code: 'KeyK', ctrlKey: true });
      
      expect(window.confirm).toHaveBeenCalledWith('Are you sure you want to clear the chat history?');
      expect(mockClearMessages).toHaveBeenCalled();
    });

    test('does not clear chat on Ctrl+K if user cancels', () => {
      // Mock window.confirm to return false
      window.confirm = jest.fn(() => false);
      
      render(<ChatInterface />);
      
      fireEvent.keyDown(window, { key: 'k', code: 'KeyK', ctrlKey: true });
      
      expect(window.confirm).toHaveBeenCalledWith('Are you sure you want to clear the chat history?');
      expect(mockClearMessages).not.toHaveBeenCalled();
    });
  });

  describe('Voice Input Button', () => {
    test('renders voice input button', () => {
      render(<ChatInterface />);
      
      const voiceButton = screen.getByTitle('Voice input (coming soon)');
      expect(voiceButton).toBeInTheDocument();
      expect(voiceButton).toBeDisabled(); // Should be disabled until task 9
    });

    test('voice button shows correct icon', () => {
      render(<ChatInterface />);
      
      const voiceButton = screen.getByTitle('Voice input (coming soon)');
      const micIcon = voiceButton.querySelector('svg');
      expect(micIcon).toBeInTheDocument();
    });
  });

  describe('Clear Chat Functionality', () => {
    test('renders clear chat button', () => {
      render(<ChatInterface />);
      
      const clearButton = screen.getByTitle('Clear chat');
      expect(clearButton).toBeInTheDocument();
    });

    test('disables clear button when no messages', () => {
      require('../../lib/chatStore').useMessages.mockReturnValue([]);
      
      render(<ChatInterface />);
      
      const clearButton = screen.getByTitle('Clear chat');
      expect(clearButton).toBeDisabled();
    });

    test('clears chat when clear button is clicked and confirmed', () => {
      window.confirm = jest.fn(() => true);
      
      render(<ChatInterface />);
      
      const clearButton = screen.getByTitle('Clear chat');
      fireEvent.click(clearButton);
      
      expect(window.confirm).toHaveBeenCalledWith('Are you sure you want to clear the chat history?');
      expect(mockClearMessages).toHaveBeenCalled();
    });
  });

  describe('Character Count', () => {
    test('shows character count when typing', () => {
      render(<ChatInterface />);
      
      const textInput = screen.getByPlaceholderText(/Type your message/);
      
      fireEvent.change(textInput, { target: { value: 'Hello' } });
      
      expect(screen.getByText('5')).toBeInTheDocument();
    });

    test('does not show character count when input is empty', () => {
      render(<ChatInterface />);
      
      expect(screen.queryByText('0')).not.toBeInTheDocument();
    });
  });

  describe('Connection Status', () => {
    test('shows connected status', () => {
      render(<ChatInterface />);
      
      expect(screen.getByText('Connected')).toBeInTheDocument();
    });

    test('shows green indicator for connected status', () => {
      render(<ChatInterface />);
      
      const statusIndicator = screen.getByText('Connected').previousElementSibling;
      expect(statusIndicator).toHaveClass('bg-green-400');
    });
  });

  describe('Input Hints', () => {
    test('shows keyboard shortcut hints', () => {
      render(<ChatInterface />);
      
      expect(screen.getByText('💡 Tip: Use Shift+Enter for new lines')).toBeInTheDocument();
    });
  });

  describe('Responsive Layout', () => {
    test('applies custom className', () => {
      const { container } = render(<ChatInterface className="custom-class" />);
      
      expect(container.firstChild).toHaveClass('custom-class');
    });

    test('has proper responsive classes', () => {
      const { container } = render(<ChatInterface />);
      
      expect(container.firstChild).toHaveClass('flex', 'flex-col', 'h-full');
    });
  });

  describe('Error Handling', () => {
    test('handles send message error gracefully', async () => {
      mockSendMessage.mockRejectedValue(new Error('Network error'));
      
      // Mock console.error to avoid test output noise
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      
      render(<ChatInterface />);
      
      const textInput = screen.getByPlaceholderText(/Type your message/);
      const sendButton = screen.getByTitle('Send message (Enter)');
      
      fireEvent.change(textInput, { target: { value: 'Test message' } });
      fireEvent.click(sendButton);
      
      await waitFor(() => {
        expect(mockSendMessage).toHaveBeenCalledWith('Test message');
      });
      
      consoleSpy.mockRestore();
    });

    test('prevents sending empty messages', () => {
      render(<ChatInterface />);
      
      const sendButton = screen.getByTitle('Send message (Enter)');
      
      fireEvent.click(sendButton);
      
      expect(mockSendMessage).not.toHaveBeenCalled();
    });

    test('prevents sending whitespace-only messages', () => {
      render(<ChatInterface />);
      
      const textInput = screen.getByPlaceholderText(/Type your message/);
      const sendButton = screen.getByTitle('Send message (Enter)');
      
      fireEvent.change(textInput, { target: { value: '   ' } });
      fireEvent.click(sendButton);
      
      expect(mockSendMessage).not.toHaveBeenCalled();
    });
  });

  describe('Loading States', () => {
    test('shows loading spinner in send button when loading', () => {
      require('../../lib/chatStore').useIsLoading.mockReturnValue(true);
      
      render(<ChatInterface />);
      
      const sendButton = screen.getByTitle('Send message (Enter)');
      const spinner = sendButton.querySelector('.animate-spin');
      expect(spinner).toBeInTheDocument();
    });

    test('shows send icon when not loading', () => {
      render(<ChatInterface />);
      
      const sendButton = screen.getByTitle('Send message (Enter)');
      const sendIcon = sendButton.querySelector('svg');
      expect(sendIcon).toBeInTheDocument();
      expect(sendIcon).not.toHaveClass('animate-spin');
    });
  });
});