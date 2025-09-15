# Design Document

## Overview

The Interactive 3D Chatbot application is a Next.js-based web application that combines modern 3D graphics with AI-powered conversations. The system architecture follows a client-side rendering approach with API routes for backend services, leveraging React Three Fiber for 3D rendering, Google Gemini AI for conversation intelligence, and ElevenLabs for voice synthesis.

The application uses a component-based architecture where the 3D scene and chat interface operate independently but communicate through shared state management. This design ensures smooth performance and allows for progressive enhancement of features.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph "Client (Browser)"
        UI[Chat Interface]
        Scene[3D Scene]
        State[Zustand Store]
        Audio[Audio Manager]
    end
    
    subgraph "Next.js API Routes"
        ChatAPI[/api/chat]
        VoiceAPI[/api/voice]
    end
    
    subgraph "External Services"
        Gemini[Google Gemini AI]
        ElevenLabs[ElevenLabs API]
        Browser[Browser Speech API]
    end
    
    UI --> State
    Scene --> State
    State --> ChatAPI
    State --> VoiceAPI
    ChatAPI --> Gemini
    VoiceAPI --> ElevenLabs
    Audio --> Browser
    Audio --> ElevenLabs
```

### Technology Stack

- **Frontend Framework**: Next.js 14 with React 18
- **3D Rendering**: React Three Fiber (@react-three/fiber) with Three.js
- **3D Utilities**: Drei (@react-three/drei) for common 3D components
- **AI Service**: Google Generative AI (@google/generative-ai)
- **Voice Synthesis**: ElevenLabs API via HTTP requests
- **State Management**: Zustand for global state
- **Styling**: Tailwind CSS for responsive design
- **Animations**: Framer Motion for UI transitions
- **HTTP Client**: Axios for API communications

### Folder Structure

```
r3f-ai-chatbot/
├── components/
│   ├── 3d/
│   │   ├── Avatar.js          # 3D character with animations
│   │   ├── Environment.js     # Virtual environment setup
│   │   ├── Particles.js       # Interactive particle effects
│   │   └── Scene.js           # Main 3D scene container
│   ├── ui/
│   │   ├── ChatInterface.js   # Chat input/output interface
│   │   ├── VoiceRecorder.js   # Voice input controls
│   │   ├── MessageBubble.js   # Individual message display
│   │   └── Settings.js        # User preferences panel
│   └── layout/
│       ├── Header.js          # App header with controls
│       └── Footer.js          # App footer
├── lib/
│   ├── gemini.js             # Gemini AI integration
│   ├── elevenlabs.js         # ElevenLabs API wrapper
│   ├── chatStore.js          # Chat state management
│   ├── audioManager.js       # Audio playback management
│   └── utils.js              # Utility functions
├── pages/
│   ├── api/
│   │   ├── chat.js           # Gemini AI endpoint
│   │   └── voice.js          # ElevenLabs endpoint
│   ├── _app.js               # Next.js app wrapper
│   ├── _document.js          # HTML document structure
│   └── index.js              # Main application page
├── public/
│   ├── models/
│   │   ├── avatar.glb        # 3D character model
│   │   └── classroom.glb     # Environment model
│   └── sounds/               # Audio assets
└── styles/
    └── globals.css           # Global styles and Tailwind
```

## Components and Interfaces

### 3D Scene Components

#### Avatar Component
```javascript
// Avatar.js - Main 3D character
interface AvatarProps {
  isListening: boolean;
  isSpeaking: boolean;
  emotion: 'neutral' | 'happy' | 'thinking';
  onInteraction: () => void;
}

// Key features:
// - GLTF model loading with animations
// - Morph targets for facial expressions
// - Bone-based mouth movement for speech sync
// - Idle animation loops (breathing, blinking)
// - Click interaction handling
```

#### Environment Component
```javascript
// Environment.js - Virtual space setup
interface EnvironmentProps {
  theme: 'classroom' | 'office' | 'nature';
  lighting: 'day' | 'night' | 'ambient';
  interactive: boolean;
}

// Key features:
// - HDR environment mapping
// - Dynamic lighting based on conversation mood
// - Interactive objects that trigger conversations
// - Particle systems for visual effects
```

#### Scene Component
```javascript
// Scene.js - Main 3D container
interface SceneProps {
  chatState: ChatState;
  onAvatarClick: () => void;
}

// Key features:
// - Canvas setup with performance optimization
// - Camera controls and positioning
// - Responsive sizing for different devices
// - Loading states and error boundaries
```

### UI Components

#### ChatInterface Component
```javascript
// ChatInterface.js - Main chat UI
interface ChatInterfaceProps {
  messages: Message[];
  onSendMessage: (text: string) => void;
  isLoading: boolean;
}

// Key features:
// - Message history display
// - Text input with send button
// - Typing indicators
// - Auto-scroll to latest messages
// - Mobile-optimized layout
```

#### VoiceRecorder Component
```javascript
// VoiceRecorder.js - Voice input handling
interface VoiceRecorderProps {
  onTranscription: (text: string) => void;
  isEnabled: boolean;
}

// Key features:
// - Browser Speech Recognition API
// - Visual recording indicators
// - Real-time transcription display
// - Error handling for unsupported browsers
```

### State Management

#### Chat Store (Zustand)
```javascript
// chatStore.js - Global chat state
interface ChatState {
  messages: Message[];
  isLoading: boolean;
  currentInput: string;
  voiceEnabled: boolean;
  avatarState: AvatarState;
  
  // Actions
  sendMessage: (text: string) => Promise<void>;
  setVoiceEnabled: (enabled: boolean) => void;
  updateAvatarState: (state: Partial<AvatarState>) => void;
}

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  audioUrl?: string;
}

interface AvatarState {
  isListening: boolean;
  isSpeaking: boolean;
  emotion: string;
  animation: string;
}
```

## Data Models

### Message Flow
```mermaid
sequenceDiagram
    participant User
    participant UI
    participant Store
    participant API
    participant Gemini
    participant ElevenLabs
    participant Avatar
    
    User->>UI: Types message
    UI->>Store: sendMessage(text)
    Store->>API: POST /api/chat
    API->>Gemini: Generate response
    Gemini-->>API: AI response
    API-->>Store: Response text
    Store->>API: POST /api/voice
    API->>ElevenLabs: Text-to-speech
    ElevenLabs-->>API: Audio data
    API-->>Store: Audio URL
    Store->>Avatar: Update speaking state
    Store->>UI: Update messages
    Avatar->>Avatar: Play lip-sync animation
```

### API Endpoints

#### Chat API (/api/chat)
```javascript
// Request
{
  message: string;
  conversationHistory: Message[];
  context?: string;
}

// Response
{
  response: string;
  conversationId: string;
  timestamp: string;
}
```

#### Voice API (/api/voice)
```javascript
// Request
{
  text: string;
  voiceId: string;
  settings: {
    stability: number;
    similarityBoost: number;
  };
}

// Response
{
  audioUrl: string;
  duration: number;
  success: boolean;
}
```

### Configuration Models
```javascript
// Environment configuration
interface AppConfig {
  gemini: {
    apiKey: string;
    model: string;
    maxTokens: number;
  };
  elevenlabs: {
    apiKey: string;
    voiceId: string;
    baseUrl: string;
  };
  avatar: {
    modelPath: string;
    animations: string[];
    defaultEmotion: string;
  };
}
```

## Error Handling

### Error Boundaries
- **3D Scene Errors**: Fallback to 2D interface if WebGL fails
- **API Failures**: Graceful degradation with retry mechanisms
- **Voice Synthesis Errors**: Continue with text-only responses
- **Network Issues**: Offline mode with message queuing

### Error Recovery Strategies
```javascript
// API error handling with exponential backoff
const apiCall = async (endpoint, data, retries = 3) => {
  try {
    return await fetch(endpoint, { method: 'POST', body: JSON.stringify(data) });
  } catch (error) {
    if (retries > 0) {
      await new Promise(resolve => setTimeout(resolve, 1000 * (4 - retries)));
      return apiCall(endpoint, data, retries - 1);
    }
    throw error;
  }
};

// 3D fallback handling
const Scene = () => {
  const [webglSupported, setWebglSupported] = useState(true);
  
  if (!webglSupported) {
    return <FallbackInterface />;
  }
  
  return (
    <ErrorBoundary onError={() => setWebglSupported(false)}>
      <Canvas>
        <Avatar />
        <Environment />
      </Canvas>
    </ErrorBoundary>
  );
};
```

## Testing Strategy

### Unit Testing
- **Component Testing**: React Testing Library for UI components
- **API Testing**: Jest for API route testing
- **Utility Testing**: Pure function testing for helpers

### Integration Testing
- **3D Scene Testing**: Mock Three.js for component integration
- **API Integration**: Test Gemini and ElevenLabs API calls
- **State Management**: Test Zustand store actions and state updates

### Performance Testing
- **3D Performance**: Frame rate monitoring and optimization
- **Memory Usage**: Texture and model memory management
- **API Response Times**: Latency testing for AI and voice services

### Accessibility Testing
- **Screen Reader Support**: ARIA labels and semantic HTML
- **Keyboard Navigation**: Tab order and keyboard shortcuts
- **Color Contrast**: WCAG compliance for visual elements
- **Motion Sensitivity**: Reduced motion preferences

### Testing Tools
```javascript
// Jest configuration for Next.js
module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleNameMapping: {
    '^@/(.*)$': '<rootDir>/$1',
  },
  transform: {
    '^.+\\.(js|jsx|ts|tsx)$': ['babel-jest', { presets: ['next/babel'] }],
  },
};

// React Testing Library example
import { render, screen, fireEvent } from '@testing-library/react';
import ChatInterface from '../components/ui/ChatInterface';

test('sends message when form is submitted', () => {
  const mockSend = jest.fn();
  render(<ChatInterface onSendMessage={mockSend} messages={[]} />);
  
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Hello' } });
  fireEvent.click(screen.getByRole('button', { name: /send/i }));
  
  expect(mockSend).toHaveBeenCalledWith('Hello');
});
```

## Performance Optimization

### 3D Rendering Optimization
- **Level of Detail (LOD)**: Multiple model resolutions based on distance
- **Frustum Culling**: Only render objects in camera view
- **Texture Compression**: Use compressed texture formats (DXT, ASTC)
- **Animation Optimization**: Limit bone count and keyframe density

### Memory Management
- **Asset Disposal**: Proper cleanup of 3D resources
- **Texture Streaming**: Load textures progressively
- **Audio Management**: Preload and cache voice responses
- **Component Unmounting**: Clean up event listeners and timers

### Network Optimization
- **API Response Caching**: Cache AI responses for repeated queries
- **Audio Compression**: Optimize voice file sizes
- **Progressive Loading**: Load 3D assets in background
- **CDN Integration**: Serve static assets from CDN

### Code Splitting
```javascript
// Dynamic imports for heavy components
const Scene = dynamic(() => import('../components/3d/Scene'), {
  ssr: false,
  loading: () => <SceneLoader />
});

const VoiceRecorder = dynamic(() => import('../components/ui/VoiceRecorder'), {
  ssr: false
});
```