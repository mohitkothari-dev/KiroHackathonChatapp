/**
 * Test Audio Conversation Page
 * Simple test page to verify audio conversation functionality
 */

import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useChatStore } from '../lib/chatStore';
import VoiceRecorder from '../components/ui/VoiceRecorder';
import AudioStatus from '../components/ui/AudioStatus';
import { formatDistanceToNow } from 'date-fns';

export default function TestAudioConversation() {
  const [inputText, setInputText] = useState('');
  const { 
    messages, 
    isLoading, 
    avatarState, 
    voiceState, 
    audioState,
    sendMessage, 
    clearMessages,
    speakText,
    stopSpeaking
  } = useChatStore();

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    
    const messageText = inputText.trim();
    setInputText('');
    
    try {
      await sendMessage(messageText);
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleTestVoice = async () => {
    console.log('Testing voice synthesis...');
    try {
      const success = await speakText('This is a test of the voice synthesis system. The avatar should be speaking now.');
      console.log('Voice synthesis result:', success);
    } catch (error) {
      console.error('Voice synthesis error:', error);
    }
  };

  const handleStopAudio = () => {
    stopSpeaking();
  };

  return (
    <>
      <Head>
        <title>Test Audio Conversation - R3F AI Chatbot</title>
        <meta name="description" content="Test page for audio conversation functionality" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 p-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-2">
              Audio Conversation Test
            </h1>
            <p className="text-white/80">
              Test the full audio conversation flow with avatar animations
            </p>
          </div>

          {/* Status Panel */}
          <div className="bg-black/20 backdrop-blur-sm rounded-lg p-6 mb-6 border border-white/10">
            <h2 className="text-xl font-semibold text-white mb-4">System Status</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              {/* Avatar State */}
              <div className="bg-white/10 rounded-lg p-4">
                <h3 className="text-sm font-medium text-white/80 mb-2">Avatar State</h3>
                <div className="space-y-1 text-sm text-white">
                  <div>Animation: <span className="font-mono">{avatarState.animation}</span></div>
                  <div>Emotion: <span className="font-mono">{avatarState.emotion}</span></div>
                  <div>Speaking: <span className="font-mono">{avatarState.isSpeaking ? 'Yes' : 'No'}</span></div>
                  <div>Listening: <span className="font-mono">{avatarState.isListening ? 'Yes' : 'No'}</span></div>
                  <div className="text-xs text-white/60 mt-2">
                    Expected Model: 
                    <br />
                    <span className="font-mono">
                      {avatarState.animation === 'thinking' ? '/models/avatar/avatar_thinking.glb' :
                       avatarState.animation === 'speaking' ? '/models/avatar/avatar_talking.glb' :
                       '/models/avatar/avatar.glb'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Voice State */}
              <div className="bg-white/10 rounded-lg p-4">
                <h3 className="text-sm font-medium text-white/80 mb-2">Voice State</h3>
                <div className="space-y-1 text-sm text-white">
                  <div>Recording: <span className="font-mono">{voiceState.isRecording ? 'Yes' : 'No'}</span></div>
                  <div>Processing: <span className="font-mono">{voiceState.isProcessing ? 'Yes' : 'No'}</span></div>
                  <div>Supported: <span className="font-mono">{voiceState.isSupported ? 'Yes' : 'No'}</span></div>
                  {voiceState.error && (
                    <div className="text-red-400">Error: {voiceState.error}</div>
                  )}
                </div>
              </div>

              {/* Audio State */}
              <div className="bg-white/10 rounded-lg p-4">
                <h3 className="text-sm font-medium text-white/80 mb-2">Audio State</h3>
                <div className="space-y-1 text-sm text-white">
                  <div>Playing: <span className="font-mono">{audioState.isPlaying ? 'Yes' : 'No'}</span></div>
                  <div>Queue: <span className="font-mono">{audioState.queue.length} items</span></div>
                  <div>Volume: <span className="font-mono">{Math.round(audioState.volume * 100)}%</span></div>
                  {audioState.error && (
                    <div className="text-red-400">Error: {audioState.error}</div>
                  )}
                </div>
              </div>
            </div>

            {/* Audio Status Component */}
            <AudioStatus className="mb-4" />

            {/* Test Controls */}
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleTestVoice}
                  disabled={isLoading || audioState.isPlaying}
                  className="px-4 py-2 bg-blue-500/80 hover:bg-blue-500 disabled:bg-white/10 disabled:cursor-not-allowed text-white rounded transition-colors"
                >
                  Test Voice Synthesis
                </button>
                <button
                  onClick={handleStopAudio}
                  disabled={!audioState.isPlaying}
                  className="px-4 py-2 bg-red-500/80 hover:bg-red-500 disabled:bg-white/10 disabled:cursor-not-allowed text-white rounded transition-colors"
                >
                  Stop Audio
                </button>
                <button
                  onClick={clearMessages}
                  disabled={messages.length === 0}
                  className="px-4 py-2 bg-gray-500/80 hover:bg-gray-500 disabled:bg-white/10 disabled:cursor-not-allowed text-white rounded transition-colors"
                >
                  Clear Messages
                </button>
              </div>
              
              {/* Avatar Animation Test Controls */}
              <div className="border-t border-white/10 pt-3">
                <h4 className="text-sm font-medium text-white/80 mb-2">Avatar Animation Tests</h4>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => useChatStore.getState().updateAvatarState({ animation: 'idle', emotion: 'neutral', isSpeaking: false, isListening: false })}
                    className="px-3 py-1 bg-gray-600/80 hover:bg-gray-600 text-white text-sm rounded transition-colors"
                  >
                    Idle
                  </button>
                  <button
                    onClick={() => useChatStore.getState().updateAvatarState({ animation: 'thinking', emotion: 'thinking', isSpeaking: false, isListening: false })}
                    className="px-3 py-1 bg-purple-600/80 hover:bg-purple-600 text-white text-sm rounded transition-colors"
                  >
                    Thinking
                  </button>
                  <button
                    onClick={() => useChatStore.getState().updateAvatarState({ animation: 'speaking', emotion: 'happy', isSpeaking: true, isListening: false })}
                    className="px-3 py-1 bg-green-600/80 hover:bg-green-600 text-white text-sm rounded transition-colors"
                  >
                    Speaking
                  </button>
                  <button
                    onClick={() => useChatStore.getState().updateAvatarState({ animation: 'thinking', emotion: 'thinking', isSpeaking: false, isListening: true })}
                    className="px-3 py-1 bg-blue-600/80 hover:bg-blue-600 text-white text-sm rounded transition-colors"
                  >
                    Listening
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Voice Input Section */}
          <div className="bg-black/20 backdrop-blur-sm rounded-lg p-6 mb-6 border border-white/10">
            <h2 className="text-xl font-semibold text-white mb-4">Voice Input</h2>
            <VoiceRecorder
              disabled={isLoading}
              showTranscription={true}
              autoSend={true}
              className="w-full"
            />
          </div>

          {/* Text Input Section */}
          <div className="bg-black/20 backdrop-blur-sm rounded-lg p-6 mb-6 border border-white/10">
            <h2 className="text-xl font-semibold text-white mb-4">Text Input</h2>
            <form onSubmit={handleSendMessage} className="flex gap-3">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type a message to test audio response..."
                className="flex-1 px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-blue-400/50"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={!inputText.trim() || isLoading}
                className="px-6 py-3 bg-blue-500/80 hover:bg-blue-500 disabled:bg-white/10 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
              >
                {isLoading ? 'Sending...' : 'Send'}
              </button>
            </form>
          </div>

          {/* Messages Section */}
          <div className="bg-black/20 backdrop-blur-sm rounded-lg p-6 border border-white/10">
            <h2 className="text-xl font-semibold text-white mb-4">
              Conversation ({messages.length} messages)
            </h2>
            
            {messages.length === 0 ? (
              <div className="text-center py-8 text-white/60">
                No messages yet. Try sending a message or using voice input!
              </div>
            ) : (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {messages.map((message) => {
                  const isUser = message.sender === 'user';
                  return (
                    <div key={message.id} className={`flex mb-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-xs lg:max-w-md ${isUser ? 'order-2' : 'order-1'}`}>
                        <div className={`px-4 py-2 rounded-lg shadow-sm ${
                          isUser 
                            ? 'bg-blue-500/80 backdrop-blur-sm border border-blue-400/30 text-white rounded-br-sm'
                            : 'bg-white/20 backdrop-blur-sm border border-white/10 text-white rounded-bl-sm'
                        }`}>
                          <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                            {message.text}
                          </p>
                          {message.audioUrl && !isUser && (
                            <div className="mt-2 flex items-center space-x-1">
                              <svg className="w-3 h-3 text-white/70" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.617.814L4.5 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.5l3.883-3.814zM15 8a3 3 0 000 6V8zM16.5 4a1 1 0 00-1 1v10a1 1 0 002 0V5a1 1 0 00-1-1z" clipRule="evenodd" />
                              </svg>
                              <span className="text-xs text-white/70">Audio available</span>
                            </div>
                          )}
                        </div>
                        {message.timestamp && (
                          <div className={`text-xs mt-1 px-2 ${isUser ? 'text-right' : 'text-left'} text-white/60`}>
                            {formatDistanceToNow(new Date(message.timestamp), { addSuffix: true })}
                          </div>
                        )}
                      </div>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                        isUser 
                          ? 'bg-blue-500/80 backdrop-blur-sm border border-blue-400/30 text-white ml-2 order-1'
                          : 'bg-white/20 backdrop-blur-sm border border-white/10 text-white mr-2 order-2'
                      }`}>
                        {isUser ? 'You' : 'AI'}
                      </div>
                    </div>
                  );
                })}
                
                {/* Loading indicator */}
                {isLoading && (
                  <div className="flex justify-start mb-4">
                    <div className="max-w-xs lg:max-w-md">
                      <div className="bg-white/20 backdrop-blur-sm border border-white/10 rounded-lg px-4 py-2 shadow-sm">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 rounded-full animate-bounce bg-white/60"></div>
                          <div className="w-2 h-2 rounded-full animate-bounce bg-white/60" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-2 h-2 rounded-full animate-bounce bg-white/60" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                      </div>
                      <div className="text-xs mt-1 px-2 text-white/70">AI is typing...</div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Instructions */}
          <div className="mt-6 text-center text-white/60 text-sm">
            <p>
              <strong>Instructions:</strong> Use voice input or text input to send messages. 
              The system will automatically respond with audio and show avatar animations.
            </p>
            <p className="mt-2">
              Expected flow: User speaks → Avatar shows thinking animation → AI responds with audio → Avatar shows talking animation
            </p>
          </div>
        </div>
      </div>
    </>
  );
}