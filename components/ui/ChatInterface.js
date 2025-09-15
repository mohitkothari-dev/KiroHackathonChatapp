import React, { useState, useRef, useEffect } from "react";
import { useChatStore, useMessages, useIsLoading } from "../../lib/chatStore";
import VoiceRecorder from "./VoiceRecorder";
import AudioControls from "./AudioControls";
import AudioStatus from "./AudioStatus";

const ChatInterface = ({ className = "" }) => {
  const [inputText, setInputText] = useState("");
  const inputRef = useRef(null);

  // Store state
  const messages = useMessages();
  const isLoading = useIsLoading();
  const { sendMessage, setCurrentInput, canSendMessage } = useChatStore();

  // Handle input changes
  const handleInputChange = (e) => {
    const value = e.target.value;
    setInputText(value);
    setCurrentInput(value);
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!canSendMessage() || !inputText.trim()) {
      return;
    }

    const messageText = inputText.trim();
    setInputText("");
    setCurrentInput("");

    try {
      await sendMessage(messageText);
    } catch (error) {
      console.error("Error sending message:", error);
      // Error handling is managed by the store
    }
  };

  // Handle keyboard shortcuts
  const handleKeyDown = (e) => {
    // Send message on Enter (but not Shift+Enter for new lines)
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }

    // Focus input on Escape or /
    if (e.key === "Escape" || e.key === "/") {
      inputRef.current?.focus();
    }
  };

  // Global keyboard shortcuts
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      // Clear chat with Ctrl+K
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        handleClearChat();
      }

      // Focus input with /
      if (
        e.key === "/" &&
        !e.ctrlKey &&
        !e.metaKey &&
        document.activeElement !== inputRef.current
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  // Handle voice transcription
  const handleVoiceTranscription = (transcribedText) => {
    setInputText(transcribedText);
    setCurrentInput(transcribedText);
  };

  // Handle clear chat
  const handleClearChat = () => {
    if (window.confirm("Are you sure you want to clear the chat history?")) {
      useChatStore.getState().clearMessages();
    }
  };

  return (
    <div
      className={`fixed bottom-0 left-1/2 transform -translate-x-1/2 w-[60%] z-50 transition-all duration-300 ${className}`}
    >
      {/* Input Area - Always visible */}
      <div
        className="bg-black/30 backdrop-blur-lg border-t border-white/10 p-4"
        style={{
          background:
            "linear-gradient(to bottom, rgba(0,0,0,0.4), rgba(0,0,0,0.6))",
          backdropFilter: "blur(15px)",
        }}
      >
        {/* Audio Status - thin audio playback above input */}
        <div className="mb-3">
          <AudioStatus />
        </div>

        {/* Audio Controls - thin audio playback controls */}
        <div className="mb-3">
          <AudioControls />
        </div>

        <form onSubmit={handleSubmit} className="flex items-end space-x-3 mb-3">
          {/* Voice Input - positioned first */}
          <div className="flex-shrink-0">
            <VoiceRecorder
              onTranscription={handleVoiceTranscription}
              disabled={isLoading}
              showTranscription={false}
              autoSend={true}
            />
          </div>

          {/* Text input */}
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={inputText}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Type your message..."
              className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400/50 disabled:opacity-50 disabled:cursor-not-allowed text-white placeholder-white/60"
              rows={1}
              style={{
                minHeight: "48px",
                maxHeight: "120px",
                overflowY: inputText.length > 100 ? "auto" : "hidden",
              }}
              disabled={isLoading}
            />

            {/* Character count */}
            {inputText.length > 0 && (
              <div className="absolute bottom-1 right-2 text-xs text-white/50">
                {inputText.length}
              </div>
            )}
          </div>

          {/* Send button */}
          <button
            type="submit"
            disabled={!canSendMessage() || !inputText.trim()}
            className="flex-shrink-0 p-3 bg-blue-500/80 hover:bg-blue-500 disabled:bg-white/10 disabled:cursor-not-allowed text-white rounded-lg transition-colors backdrop-blur-sm"
            title="Send message"
          >
            {isLoading ? (
              <svg
                className="w-5 h-5 animate-spin"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
            ) : (
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                />
              </svg>
            )}
          </button>

          {/* Clear chat button */}
          <button
            type="button"
            onClick={handleClearChat}
            className="flex-shrink-0 p-3 bg-white/10 hover:bg-red-500/20 backdrop-blur-sm rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-white/80 hover:text-red-400"
            title="Clear chat (Ctrl+K)"
            disabled={messages.length === 0}
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        </form>

        {/* Keyboard shortcuts */}
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-white/60">
          <div className="flex items-center space-x-1">
            <kbd className="px-2 py-1 bg-white/10 rounded text-xs">Enter</kbd>
            <span>Send</span>
          </div>
          <div className="flex items-center space-x-1">
            <kbd className="px-2 py-1 bg-white/10 rounded text-xs">
              Shift+Enter
            </kbd>
            <span>New line</span>
          </div>
          <div className="flex items-center space-x-1">
            <kbd className="px-2 py-1 bg-white/10 rounded text-xs">Ctrl+K</kbd>
            <span>Clear</span>
          </div>
          <div className="flex items-center space-x-1">
            <kbd className="px-2 py-1 bg-white/10 rounded text-xs">Space</kbd>
            <span>Voice</span>
          </div>
          <div className="flex items-center space-x-1">
            <kbd className="px-2 py-1 bg-white/10 rounded text-xs">/</kbd>
            <span>Focus</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
