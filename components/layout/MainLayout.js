import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import ChatInterface from '../ui/ChatInterface';
import { useChatStore } from '../../lib/chatStore';

// Dynamically import 3D Scene to avoid SSR issues
const Scene = dynamic(() => import('../3d/Scene'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-600">Loading 3D Scene...</p>
      </div>
    </div>
  )
});

const MainLayout = ({ children }) => {
  const { messages, avatarState, sendMessage } = useChatStore();

  // Handle clicks on interactive objects in the 3D scene
  const handleObjectClick = (prompt) => {
    if (prompt && typeof sendMessage === 'function') {
      sendMessage(prompt);
    }
  };

  // Handle avatar clicks
  const handleAvatarClick = () => {
    const greetings = [
      "Hello! How can I help you today?",
      "Hi there! What would you like to talk about?",
      "Greetings! I'm here to chat with you.",
      "Hey! Feel free to ask me anything.",
      "Hello! Click on objects around me or just start chatting!"
    ];
    const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];
    handleObjectClick(randomGreeting);
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-gray-900 relative">
      {/* Main content area */}
      <div className="h-full w-full relative">
        
        {/* 3D Scene Container - Full screen with bottom padding for chat */}
        <div className="absolute inset-0">
          <Scene 
            onAvatarClick={handleAvatarClick}
            onObjectClick={handleObjectClick}
          />
        </div>

        {/* Avatar Status Indicator */}
        {avatarState && (
          <div className="absolute top-4 right-4 z-20 bg-white/10 backdrop-blur-sm rounded-lg p-3 text-white text-sm">
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${
                avatarState.isSpeaking ? 'bg-green-400 animate-pulse' :
                avatarState.isListening ? 'bg-blue-400 animate-pulse' :
                'bg-gray-400'
              }`}></div>
              <span className="capitalize">
                {avatarState.isSpeaking ? 'Speaking' :
                 avatarState.isListening ? 'Listening' :
                 avatarState.emotion || 'Idle'}
              </span>
            </div>
          </div>
        )}

        {/* Performance Indicator (Development) */}
        {process.env.NODE_ENV === 'development' && (
          <div className="absolute top-4 left-4 z-20 bg-black/50 backdrop-blur-sm rounded px-2 py-1 text-white text-xs">
            <div>Messages: {messages.length}</div>
            <div>Avatar: {avatarState?.emotion || 'idle'}</div>
          </div>
        )}

        {/* Sticky Bottom Chat Interface */}
        <ChatInterface />

        {/* Custom children content */}
        {children}
      </div>
    </div>
  );
};

export default MainLayout;