# Chat Store Documentation

The chat store is the central state management system for the interactive 3D chatbot application. It uses Zustand for lightweight, performant state management.

## Overview

The store manages five main areas of state:
- **Chat State**: Messages, loading states, and conversation management
- **Avatar State**: 3D character animations, emotions, and interactions
- **Voice State**: Speech recognition, recording, and transcription
- **Audio State**: Voice synthesis playback and audio queue management
- **Settings**: User preferences and configuration

## Installation & Setup

The store is already configured and ready to use. Simply import the hooks you need:

```javascript
import { 
  useChatStore, 
  useMessages, 
  useIsLoading,
  useAvatarState 
} from '../lib/chatStore';
```

## Core Concepts

### State Structure

```javascript
{
  // Chat Management
  messages: Message[],
  isLoading: boolean,
  currentInput: string,
  conversationId: string,
  
  // Avatar Control
  avatarState: {
    isListening: boolean,
    isSpeaking: boolean,
    emotion: 'neutral' | 'happy' | 'thinking' | 'surprised',
    animation: 'idle' | 'speaking' | 'listening' | 'thinking',
    lastInteraction: Date
  },
  
  // Voice Recording
  voiceState: {
    isRecording: boolean,
    isProcessing: boolean,
    transcription: string,
    error: string,
    isSupported: boolean
  },
  
  // Audio Playback
  audioState: {
    isPlaying: boolean,
    currentAudioUrl: string,
    queue: string[],
    volume: number,
    error: string
  },
  
  // User Settings
  settings: {
    voiceEnabled: boolean,
    autoPlay: boolean,
    theme: string,
    avatarModel: string
  }
}
```

### Message Structure

```javascript
{
  id: string,           // Unique identifier
  text: string,         // Message content
  sender: 'user' | 'ai', // Message sender
  timestamp: Date,      // When message was created
  audioUrl?: string     // Optional audio file URL
}
```

## Usage Patterns

### 1. Reading State (Recommended)

Use individual selectors for better performance:

```javascript
import { useMessages, useIsLoading, useAvatarState } from '../lib/chatStore';

function ChatComponent() {
  const messages = useMessages();
  const isLoading = useIsLoading();
  const avatarState = useAvatarState();
  
  return (
    <div>
      {messages.map(msg => <div key={msg.id}>{msg.text}</div>)}
      {isLoading && <div>Loading...</div>}
      <div>Avatar emotion: {avatarState.emotion}</div>
    </div>
  );
}
```

### 2. Using Actions

Access actions through the main store:

```javascript
import { useChatStore } from '../lib/chatStore';

function MessageInput() {
  const { 
    sendMessage, 
    currentInput, 
    setCurrentInput,
    canSendMessage 
  } = useChatStore();
  
  const handleSend = async () => {
    if (canSendMessage()) {
      await sendMessage(currentInput);
    }
  };
  
  return (
    <div>
      <input 
        value={currentInput}
        onChange={(e) => setCurrentInput(e.target.value)}
      />
      <button onClick={handleSend}>Send</button>
    </div>
  );
}
```

### 3. Avatar Control

```javascript
import { useChatStore, useAvatarState } from '../lib/chatStore';

function AvatarController() {
  const avatarState = useAvatarState();
  const { updateAvatarState, setAvatarEmotion } = useChatStore();
  
  const handleAvatarClick = () => {
    updateAvatarState({
      emotion: 'happy',
      animation: 'wave'
    });
  };
  
  const handleStartSpeaking = () => {
    setAvatarEmotion('happy');
    updateAvatarState({
      isSpeaking: true,
      animation: 'speaking'
    });
  };
  
  return (
    <div>
      <div>Current emotion: {avatarState.emotion}</div>
      <button onClick={handleAvatarClick}>Make Happy</button>
      <button onClick={handleStartSpeaking}>Start Speaking</button>
    </div>
  );
}
```

### 4. Voice Recording

```javascript
import { useChatStore, useVoiceState } from '../lib/chatStore';

function VoiceRecorder() {
  const voiceState = useVoiceState();
  const { 
    startRecording, 
    stopRecording, 
    processVoiceInput 
  } = useChatStore();
  
  const handleToggleRecording = () => {
    if (voiceState.isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };
  
  if (!voiceState.isSupported) {
    return <div>Voice recording not supported</div>;
  }
  
  return (
    <div>
      <button onClick={handleToggleRecording}>
        {voiceState.isRecording ? 'Stop' : 'Start'} Recording
      </button>
      {voiceState.transcription && (
        <div>Transcription: {voiceState.transcription}</div>
      )}
      {voiceState.error && (
        <div>Error: {voiceState.error}</div>
      )}
    </div>
  );
}
```

### 5. Audio Playback

```javascript
import { useChatStore, useAudioState } from '../lib/chatStore';

function AudioPlayer() {
  const audioState = useAudioState();
  const { 
    playAudioResponse, 
    setAudioVolume,
    clearAudioQueue 
  } = useChatStore();
  
  return (
    <div>
      <div>Playing: {audioState.isPlaying ? 'Yes' : 'No'}</div>
      <div>Queue: {audioState.queue.length} items</div>
      <input
        type="range"
        min="0"
        max="1"
        step="0.1"
        value={audioState.volume}
        onChange={(e) => setAudioVolume(parseFloat(e.target.value))}
      />
      <button onClick={() => clearAudioQueue()}>
        Clear Queue
      </button>
    </div>
  );
}
```

## Available Hooks

### State Selectors
- `useMessages()` - Get message array
- `useIsLoading()` - Get loading state
- `useAvatarState()` - Get avatar state object
- `useVoiceState()` - Get voice recording state
- `useAudioState()` - Get audio playback state
- `useSettings()` - Get user settings

### Action Hooks (Individual)
- `useChatActions()` - Get sendMessage function
- `useAddMessage()` - Get addMessage function
- `useAvatarActions()` - Get updateAvatarState function
- `useVoiceActions()` - Get startRecording function
- `useAudioActions()` - Get playAudioResponse function

### Main Store Hook
- `useChatStore()` - Access all state and actions

## Complex Actions

### Sending Messages

The `sendMessage` action handles the complete flow:

```javascript
const { sendMessage } = useChatStore();

// This will:
// 1. Add user message to history
// 2. Set loading state
// 3. Update avatar to thinking
// 4. Call AI API (when implemented)
// 5. Add AI response
// 6. Update avatar to speaking
// 7. Clear loading state
await sendMessage('Hello AI!');
```

### Processing Voice Input

```javascript
const { processVoiceInput } = useChatStore();

// This will:
// 1. Set processing state
// 2. Update avatar to listening
// 3. Process audio blob (when implemented)
// 4. Set transcription
// 5. Send transcribed message
// 6. Reset states
await processVoiceInput(audioBlob);
```

### Playing Audio Response

```javascript
const { playAudioResponse } = useChatStore();

// This will:
// 1. Set audio playing state
// 2. Update avatar to speaking
// 3. Play audio (when implemented)
// 4. Sync avatar mouth movements
// 5. Reset states when complete
await playAudioResponse('audio-url.mp3');
```

## Utility Functions

The store provides several utility functions:

```javascript
const { 
  getLastMessage,
  getMessagesByType,
  hasActiveAudio,
  canSendMessage,
  resetStore 
} = useChatStore();

// Get the most recent message
const lastMessage = getLastMessage();

// Get all user messages
const userMessages = getMessagesByType('user');

// Check if audio is playing or queued
const audioActive = hasActiveAudio();

// Check if a message can be sent
const canSend = canSendMessage();

// Reset entire store to initial state
resetStore();
```

## Error Handling

The store includes comprehensive error handling:

```javascript
// Voice errors
const voiceState = useVoiceState();
if (voiceState.error) {
  console.error('Voice error:', voiceState.error);
}

// Audio errors
const audioState = useAudioState();
if (audioState.error) {
  console.error('Audio error:', audioState.error);
}

// Message sending errors
try {
  await sendMessage('Hello');
} catch (error) {
  console.error('Failed to send message:', error);
}
```

## Performance Tips

1. **Use individual selectors** instead of the main store hook when you only need specific state:
   ```javascript
   // Good
   const messages = useMessages();
   
   // Less optimal
   const { messages } = useChatStore();
   ```

2. **Avoid creating objects in selectors** to prevent unnecessary re-renders:
   ```javascript
   // Good
   const sendMessage = useChatActions();
   
   // Avoid (creates new object each render)
   const actions = useChatStore(state => ({ 
     sendMessage: state.sendMessage 
   }));
   ```

3. **Use the utility functions** for computed values instead of deriving them in components.

## Testing

The store includes comprehensive unit tests. Run them with:

```bash
npm test -- --testPathPattern=chatStore.test.js
```

See `__tests__/chatStore.test.js` for examples of how to test components that use the store.

## Integration with APIs

The store is designed to work with external APIs. The placeholder implementations in `sendMessage`, `processVoiceInput`, and `playAudioResponse` should be replaced with actual API calls when the Gemini AI and ElevenLabs integrations are implemented.

## DevTools

The store is configured with Zustand DevTools for debugging. Install the Redux DevTools browser extension to inspect state changes during development.