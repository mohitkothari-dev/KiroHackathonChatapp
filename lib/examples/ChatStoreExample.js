import React from 'react';
import { 
  useChatStore, 
  useMessages, 
  useIsLoading, 
  useAvatarState,
  useVoiceState,
  useAudioState,
  useSettings
} from '../chatStore';

/**
 * Example component demonstrating how to use the chat store
 * This shows the recommended patterns for consuming store state and actions
 */
export default function ChatStoreExample() {
  // Using individual selectors for better performance
  const messages = useMessages();
  const isLoading = useIsLoading();
  const avatarState = useAvatarState();
  const voiceState = useVoiceState();
  const audioState = useAudioState();
  const settings = useSettings();

  // Using the main store for actions (alternative approach)
  const { 
    sendMessage, 
    addMessage, 
    setCurrentInput,
    currentInput,
    updateAvatarState,
    startRecording,
    stopRecording,
    toggleVoiceEnabled
  } = useChatStore();

  const handleSendMessage = async () => {
    if (currentInput.trim()) {
      try {
        await sendMessage(currentInput);
      } catch (error) {
        console.error('Failed to send message:', error);
      }
    }
  };

  const handleVoiceToggle = () => {
    if (voiceState.isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const handleAvatarClick = () => {
    updateAvatarState({
      emotion: 'happy',
      animation: 'wave'
    });
  };

  return (
    <div className="chat-store-example p-4 max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-4">Chat Store Example</h2>
      
      {/* Settings Panel */}
      <div className="mb-4 p-3 bg-gray-100 rounded">
        <h3 className="font-semibold mb-2">Settings</h3>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={settings.voiceEnabled}
            onChange={toggleVoiceEnabled}
            className="mr-2"
          />
          Voice Enabled
        </label>
        <p className="text-sm text-gray-600 mt-1">
          Theme: {settings.theme} | Auto-play: {settings.autoPlay ? 'On' : 'Off'}
        </p>
      </div>

      {/* Avatar State Display */}
      <div className="mb-4 p-3 bg-blue-100 rounded">
        <h3 className="font-semibold mb-2">Avatar State</h3>
        <div className="text-sm">
          <p>Emotion: {avatarState.emotion}</p>
          <p>Animation: {avatarState.animation}</p>
          <p>Speaking: {avatarState.isSpeaking ? 'Yes' : 'No'}</p>
          <p>Listening: {avatarState.isListening ? 'Yes' : 'No'}</p>
        </div>
        <button
          onClick={handleAvatarClick}
          className="mt-2 px-3 py-1 bg-blue-500 text-white rounded text-sm"
        >
          Make Avatar Happy
        </button>
      </div>

      {/* Voice State Display */}
      <div className="mb-4 p-3 bg-green-100 rounded">
        <h3 className="font-semibold mb-2">Voice State</h3>
        <div className="text-sm">
          <p>Recording: {voiceState.isRecording ? 'Yes' : 'No'}</p>
          <p>Processing: {voiceState.isProcessing ? 'Yes' : 'No'}</p>
          <p>Supported: {voiceState.isSupported ? 'Yes' : 'No'}</p>
          {voiceState.transcription && (
            <p>Transcription: &quot;{voiceState.transcription}&quot;</p>
          )}
          {voiceState.error && (
            <p className="text-red-600">Error: {voiceState.error}</p>
          )}
        </div>
        <button
          onClick={handleVoiceToggle}
          disabled={!voiceState.isSupported}
          className={`mt-2 px-3 py-1 rounded text-sm ${
            voiceState.isRecording 
              ? 'bg-red-500 text-white' 
              : 'bg-green-500 text-white'
          } ${!voiceState.isSupported ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {voiceState.isRecording ? 'Stop Recording' : 'Start Recording'}
        </button>
      </div>

      {/* Audio State Display */}
      <div className="mb-4 p-3 bg-purple-100 rounded">
        <h3 className="font-semibold mb-2">Audio State</h3>
        <div className="text-sm">
          <p>Playing: {audioState.isPlaying ? 'Yes' : 'No'}</p>
          <p>Volume: {Math.round(audioState.volume * 100)}%</p>
          <p>Queue Length: {audioState.queue.length}</p>
          {audioState.currentAudioUrl && (
            <p>Current: {audioState.currentAudioUrl}</p>
          )}
          {audioState.error && (
            <p className="text-red-600">Error: {audioState.error}</p>
          )}
        </div>
      </div>

      {/* Message Input */}
      <div className="mb-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={currentInput}
            onChange={(e) => setCurrentInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Type a message..."
            className="flex-1 px-3 py-2 border rounded"
            disabled={isLoading}
          />
          <button
            onClick={handleSendMessage}
            disabled={isLoading || !currentInput.trim()}
            className="px-4 py-2 bg-blue-500 text-white rounded disabled:opacity-50"
          >
            {isLoading ? 'Sending...' : 'Send'}
          </button>
        </div>
      </div>

      {/* Messages Display */}
      <div className="mb-4">
        <h3 className="font-semibold mb-2">Messages ({messages.length})</h3>
        <div className="max-h-40 overflow-y-auto border rounded p-2">
          {messages.length === 0 ? (
            <p className="text-gray-500 text-sm">No messages yet</p>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`mb-2 p-2 rounded text-sm ${
                  message.sender === 'user' 
                    ? 'bg-blue-100 ml-4' 
                    : 'bg-gray-100 mr-4'
                }`}
              >
                <div className="font-semibold">
                  {message.sender === 'user' ? 'You' : 'AI'}
                </div>
                <div>{message.text}</div>
                <div className="text-xs text-gray-500 mt-1">
                  {message.timestamp.toLocaleTimeString()}
                  {message.audioUrl && ' 🔊'}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-2 text-sm">
        <button
          onClick={() => addMessage('Hello!', 'user')}
          className="px-2 py-1 bg-gray-200 rounded"
        >
          Add User Message
        </button>
        <button
          onClick={() => addMessage('Hi there!', 'ai', 'audio-url.mp3')}
          className="px-2 py-1 bg-gray-200 rounded"
        >
          Add AI Message
        </button>
      </div>
    </div>
  );
}

/**
 * Usage Examples:
 * 
 * 1. Basic message sending:
 * ```jsx
 * const { sendMessage } = useChatStore();
 * await sendMessage('Hello AI!');
 * ```
 * 
 * 2. Using individual selectors for performance:
 * ```jsx
 * const messages = useMessages();
 * const isLoading = useIsLoading();
 * ```
 * 
 * 3. Avatar control:
 * ```jsx
 * const { updateAvatarState } = useChatStore();
 * updateAvatarState({ emotion: 'happy', isSpeaking: true });
 * ```
 * 
 * 4. Voice recording:
 * ```jsx
 * const { startRecording, stopRecording } = useChatStore();
 * const voiceState = useVoiceState();
 * 
 * if (voiceState.isSupported) {
 *   startRecording();
 * }
 * ```
 * 
 * 5. Settings management:
 * ```jsx
 * const { updateSettings, toggleVoiceEnabled } = useChatStore();
 * updateSettings({ theme: 'office', autoPlay: false });
 * ```
 */