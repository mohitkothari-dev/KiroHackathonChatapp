# Technology Stack & Build System

## Core Technologies

### Frontend Framework
- **Next.js 14** with React 18 - Full-stack React framework with API routes
- **TypeScript** - Type safety and better developer experience

### 3D Graphics Stack
- **React Three Fiber (@react-three/fiber)** - React renderer for Three.js
- **Three.js** - Core 3D graphics library
- **Drei (@react-three/drei)** - Useful helpers and abstractions for R3F
- **GLTF Models** - 3D assets (avatar.glb, classroom.glb)

### AI & Voice Services
- **Google Generative AI (@google/generative-ai)** - Gemini AI for conversations
- **ElevenLabs API** - High-quality text-to-speech synthesis
- **Browser Speech Recognition API** - Voice input handling

### State & Data Management
- **Zustand** - Lightweight state management
- **Axios** - HTTP client for API requests
- **React Hook Form** - Form handling and validation

### Styling & Animation
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Animation library for UI transitions
- **PostCSS & Autoprefixer** - CSS processing

### Development Tools
- **ESLint** - Code linting with Next.js config
- **Jest** - Unit testing framework
- **React Testing Library** - Component testing

## Build Commands

### Development
```bash
npm run dev          # Start development server on localhost:3000
npm run lint         # Run ESLint code analysis
```

### Production
```bash
npm run build        # Create optimized production build
npm run start        # Start production server
```

### Testing
```bash
npm test             # Run Jest test suite
npm run test:watch   # Run tests in watch mode
npm run test:coverage # Generate test coverage report
```

## Environment Configuration

### Required Environment Variables
```bash
# Google Gemini AI
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here

# ElevenLabs API
NEXT_PUBLIC_ELEVENLABS_API_KEY=your_elevenlabs_api_key_here
NEXT_PUBLIC_ELEVENLABS_VOICE_ID=pNInz6obpgDQGcFmaJgB

# Optional Configuration
NEXT_PUBLIC_APP_NAME="AI Chatbot"
NEXT_PUBLIC_MAX_TOKENS=1000
```

## Performance Considerations

### 3D Optimization
- Use Level of Detail (LOD) for 3D models
- Implement frustum culling for off-screen objects
- Compress textures using DXT/ASTC formats
- Limit animation bone count and keyframes

### Memory Management
- Dispose of 3D resources properly on component unmount
- Implement texture streaming for large assets
- Cache audio responses to reduce API calls
- Use React.memo and useMemo for expensive computations

### Mobile Optimization
- Reduce 3D model complexity for mobile devices
- Implement touch-optimized controls
- Use responsive design patterns
- Test performance on various mobile GPUs

## API Integration Patterns

### Error Handling
- Implement exponential backoff for API retries
- Graceful degradation when services are unavailable
- User-friendly error messages with recovery options

### Caching Strategy
- Cache AI responses for frequently asked questions
- Preload and cache voice audio files
- Use browser storage for user preferences