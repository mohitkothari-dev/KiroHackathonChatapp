# Project Structure & Organization

## Folder Architecture

```
r3f-ai-chatbot/
├── .kiro/                    # Kiro IDE configuration
│   ├── specs/               # Project specifications
│   └── steering/            # AI assistant guidance rules
├── components/              # React components organized by domain
│   ├── 3d/                 # 3D scene components
│   │   ├── Avatar.js       # Main 3D character with animations
│   │   ├── Environment.js  # Virtual environment setup
│   │   ├── Particles.js    # Interactive particle effects
│   │   └── Scene.js        # Main 3D scene container
│   ├── ui/                 # User interface components
│   │   ├── ChatInterface.js # Chat input/output interface
│   │   ├── VoiceRecorder.js # Voice input controls
│   │   ├── MessageBubble.js # Individual message display
│   │   └── Settings.js     # User preferences panel
│   └── layout/             # Layout components
│       ├── Header.js       # App header with controls
│       └── Footer.js       # App footer
├── lib/                    # Utility libraries and integrations
│   ├── gemini.js          # Google Gemini AI integration
│   ├── elevenlabs.js      # ElevenLabs API wrapper
│   ├── chatStore.js       # Zustand chat state management
│   ├── audioManager.js    # Audio playback management
│   └── utils.js           # General utility functions
├── pages/                 # Next.js pages and API routes
│   ├── api/               # Backend API endpoints
│   │   ├── chat.js        # Gemini AI conversation endpoint
│   │   └── voice.js       # ElevenLabs text-to-speech endpoint
│   ├── _app.js            # Next.js app wrapper
│   ├── _document.js       # HTML document structure
│   └── index.js           # Main application page
├── public/                # Static assets
│   ├── models/            # 3D model files
│   │   ├── avatar.glb     # 3D character model
│   │   └── classroom.glb  # Environment model
│   └── sounds/            # Audio assets and sound effects
├── styles/                # Styling files
│   └── globals.css        # Global styles and Tailwind imports
├── package.json           # Dependencies and scripts
└── readme.md             # Project documentation
```

## Component Organization Principles

### 3D Components (`components/3d/`)
- **Avatar.js**: Main 3D character with GLTF loading, animations, and interaction handling
- **Environment.js**: Virtual space setup with lighting, HDR environments, and interactive objects
- **Particles.js**: Visual effects that respond to conversation activity
- **Scene.js**: Main 3D container with Canvas setup, camera controls, and performance optimization

### UI Components (`components/ui/`)
- **ChatInterface.js**: Primary chat interface with message history and input handling
- **VoiceRecorder.js**: Voice input controls using browser Speech Recognition API
- **MessageBubble.js**: Individual message display with sender identification and timestamps
- **Settings.js**: User preferences for voice, avatar, and accessibility options

### Layout Components (`components/layout/`)
- **Header.js**: Application header with navigation and control buttons
- **Footer.js**: Application footer with additional information and links

## State Management Architecture

### Zustand Store Structure (`lib/chatStore.js`)
```javascript
// Global state organization
{
  messages: [],           // Chat message history
  isLoading: boolean,     // API request status
  currentInput: string,   // Current user input
  voiceEnabled: boolean,  // Voice feature toggle
  avatarState: {          // 3D avatar state
    isListening: boolean,
    isSpeaking: boolean,
    emotion: string,
    animation: string
  }
}
```

## API Route Organization (`pages/api/`)

### Chat Endpoint (`/api/chat`)
- Handles Gemini AI conversation requests
- Manages conversation context and history
- Implements error handling and retry logic

### Voice Endpoint (`/api/voice`)
- Processes ElevenLabs text-to-speech requests
- Manages audio file generation and caching
- Handles voice synthesis errors gracefully

## Asset Management (`public/`)

### 3D Models (`public/models/`)
- **avatar.glb**: Main character model with rigged animations
- **classroom.glb**: Environment model for virtual space
- Additional models should follow `.glb` format for optimization

### Audio Assets (`public/sounds/`)
- Background ambient sounds
- UI interaction sound effects
- Cached voice response files

## File Naming Conventions

### Components
- Use PascalCase for component files: `ChatInterface.js`, `VoiceRecorder.js`
- Match component name with file name
- Use descriptive names that indicate component purpose

### Utilities and Libraries
- Use camelCase for utility files: `audioManager.js`, `chatStore.js`
- Group related functionality in single files
- Keep API integrations separate: `gemini.js`, `elevenlabs.js`

### Assets
- Use kebab-case for asset files: `avatar.glb`, `classroom.glb`
- Include descriptive names for easy identification
- Organize by type in appropriate subdirectories

## Import/Export Patterns

### Component Exports
```javascript
// Default export for main component
export default function ChatInterface({ messages, onSendMessage }) {
  // Component implementation
}

// Named exports for utilities
export { validateMessage, formatTimestamp };
```

### Library Imports
```javascript
// Group imports by source
import React, { useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';

// Local imports last
import { useChatStore } from '../lib/chatStore';
import Avatar from './Avatar';
```

## Code Organization Best Practices

### Component Structure
1. Imports (external libraries first, then local)
2. Component definition with props destructuring
3. State and hooks
4. Event handlers and utility functions
5. Render logic with clear JSX structure
6. Export statement

### Error Boundaries
- Wrap 3D components in error boundaries
- Provide fallback UI for failed components
- Log errors for debugging while maintaining user experience

### Performance Optimization
- Use React.memo for expensive components
- Implement lazy loading for heavy 3D assets
- Separate concerns between 3D rendering and UI logic