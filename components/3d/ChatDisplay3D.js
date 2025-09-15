import React from "react";
import { Html } from "@react-three/drei";
import { formatDistanceToNow } from "date-fns";

const ChatDisplay3D = ({
  messages = [],
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  isTyping = false,
  scale = 0.01,
}) => {
  // Use real messages, show welcome message if empty
  const displayMessages =
    messages.length === 0
      ? [
          {
            text: "Welcome to the AI Classroom! Start chatting to see messages appear here.",
            sender: "ai",
            timestamp: new Date(),
          },
        ]
      : messages;

  return (
    <group position={position} rotation={rotation}>
      {/* Remove debug sphere since positioning is confirmed */}

      <Html
        transform
        occlude={false}
        scale={scale}
        distanceFactor={3}
        zIndexRange={[100, 0]}
      >
        <div className="w-[1400px] h-[600px] bg-transparent backdrop-blur-sm rounded-2xl overflow-hidden relative">
          {/* Messages Container with Custom Scrollbar */}
          <div className="h-full overflow-y-auto space-y-6 p-4 custom-scrollbar">
            {displayMessages.map((message, index) => {
              const { text, sender, timestamp, audioUrl } = message;
              const isUser = sender === "user";
              const isAI = sender === "ai";

              return (
                <div
                  key={index}
                  className={`flex mb-8 animate-fade-in ${
                    isUser ? "justify-end" : "justify-start"
                  }`}
                >
                  <div className={`max-w-[70%] inline-block ${isUser ? "order-2" : "order-1"}`}>
                    {/* Message bubble */}
                    <div
                      className={`
                      px-6 py-4 rounded-2xl shadow-lg transform transition-all duration-200 hover:scale-105 inline-block
                      ${
                        isUser
                          ? "bg-gradient-to-r from-amber-800 to-amber-900 text-white rounded-br-md shadow-amber-300"
                          : "bg-gradient-to-r from-gray-800 to-gray-900 text-white rounded-bl-md shadow-gray-400"
                      }
                    `}
                    >
                      <p className="text-4xl leading-relaxed whitespace-pre-wrap break-words font-semibold">
                        {text}
                      </p>

                      {/* Audio indicator for AI messages */}
                      {isAI && audioUrl && (
                        <div className="mt-3 flex items-center space-x-2 opacity-80">
                          <div className="flex space-x-1">
                            <div className="w-1 h-3 bg-green-400 rounded-full animate-pulse"></div>
                            <div
                              className="w-1 h-2 bg-green-300 rounded-full animate-pulse"
                              style={{ animationDelay: "0.1s" }}
                            ></div>
                            <div
                              className="w-1 h-4 bg-green-400 rounded-full animate-pulse"
                              style={{ animationDelay: "0.2s" }}
                            ></div>
                            <div
                              className="w-1 h-2 bg-green-300 rounded-full animate-pulse"
                              style={{ animationDelay: "0.3s" }}
                            ></div>
                          </div>
                          <span className="text-2xl text-white/80 font-medium">
                            🔊 Audio available
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Timestamp */}
                    {timestamp && (
                      <div
                        className={`text-sm mt-3 px-2 ${
                          isUser ? "text-right" : "text-left"
                        } text-white/70 font-medium`}
                      >
                        {formatDistanceToNow(new Date(timestamp), {
                          addSuffix: true,
                        })}
                      </div>
                    )}
                  </div>

                  {/* Avatar */}
                  <div
                    className={`
                    w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold shadow-lg border-2 border-white/50
                    ${
                      isUser
                        ? "bg-gradient-to-br from-amber-700 to-amber-800 text-white ml-4 order-1"
                        : "bg-gradient-to-br from-gray-700 to-gray-800 text-white mr-4 order-2"
                    }
                  `}
                  >
                    {isUser ? "👤" : "🤖"}
                  </div>
                </div>
              );
            })}

            {/* Typing indicator */}
            {isTyping && (
              <div className="flex justify-start mb-8 animate-fade-in">
                <div className="max-w-[70%] inline-block order-1">
                  <div className="px-6 py-4 rounded-2xl shadow-lg bg-gradient-to-r from-gray-800 to-gray-900 border border-gray-700 rounded-bl-md inline-block">
                    <div className="flex items-center space-x-3">
                      <div className="flex space-x-1">
                        <div className="w-3 h-3 rounded-full animate-bounce bg-gray-400"></div>
                        <div
                          className="w-3 h-3 rounded-full animate-bounce bg-gray-300"
                          style={{ animationDelay: "0.1s" }}
                        ></div>
                        <div
                          className="w-3 h-3 rounded-full animate-bounce bg-gray-400"
                          style={{ animationDelay: "0.2s" }}
                        ></div>
                      </div>
                      <span className="text-4xl text-white font-semibold">
                        AI is thinking...
                      </span>
                    </div>
                  </div>
                </div>
                <div className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold shadow-lg border-2 border-white/50 bg-gradient-to-br from-gray-700 to-gray-800 text-white mr-4 order-2">
                  🤖
                </div>
              </div>
            )}
          </div>
        </div>
      </Html>
    </group>
  );
};

export default ChatDisplay3D;
