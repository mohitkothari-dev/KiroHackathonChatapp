import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { speakWithFallback } from "./voiceFallback";
import { getAudioManager } from "./audioManager";
import { getFallbackAudioManager } from "./audioFallback";
import { getVoiceConfig } from "./voiceConfig";

// Message interface structure
const createMessage = (text, sender, audioUrl = null) => ({
  id: crypto.randomUUID(),
  text,
  sender, // 'user' | 'ai'
  timestamp: new Date(),
  audioUrl,
});

// Avatar state interface
const createAvatarState = () => ({
  isListening: false,
  isSpeaking: false,
  emotion: "neutral", // 'neutral' | 'happy' | 'thinking' | 'surprised'
  animation: "idle", // 'idle' | 'speaking' | 'listening' | 'thinking'
  lastInteraction: null,
});

// Voice recording state interface
const createVoiceState = () => ({
  isRecording: false,
  isProcessing: false,
  transcription: "",
  error: null,
  isSupported:
    typeof window !== "undefined" && "webkitSpeechRecognition" in window,
});

// Audio playback state interface
const createAudioState = () => ({
  isPlaying: false,
  currentAudioUrl: null,
  queue: [],
  volume: 0.8,
  error: null,
});

export const useChatStore = create(
  devtools(
    (set, get) => ({
      // Chat state
      messages: [],
      isLoading: false,
      currentInput: "",
      conversationId: null,

      // Avatar state
      avatarState: createAvatarState(),

      // Voice recording state
      voiceState: createVoiceState(),

      // Audio playback state
      audioState: createAudioState(),

      // Settings
      settings: {
        voiceEnabled: true,
        autoPlay: true,
        theme: "classroom",
        avatarModel: "default",
      },

      // Chat Actions
      addMessage: (text, sender, audioUrl = null) => {
        const message = createMessage(text, sender, audioUrl);
        set((state) => ({
          messages: [...state.messages, message],
        }));
        return message;
      },

      updateMessage: (messageId, updates) => {
        set((state) => ({
          messages: state.messages.map((msg) =>
            msg.id === messageId ? { ...msg, ...updates } : msg
          ),
        }));
      },

      clearMessages: () => {
        set({ messages: [] });
      },

      setLoading: (isLoading) => {
        set({ isLoading });
      },

      setCurrentInput: (input) => {
        set({ currentInput: input });
      },

      setConversationId: (id) => {
        set({ conversationId: id });
      },

      // Avatar Actions
      updateAvatarState: (updates) => {
        set((state) => ({
          avatarState: {
            ...state.avatarState,
            ...updates,
            lastInteraction: new Date(),
          },
        }));
      },

      setAvatarEmotion: (emotion) => {
        set((state) => ({
          avatarState: { ...state.avatarState, emotion },
        }));
      },

      setAvatarAnimation: (animation) => {
        set((state) => ({
          avatarState: { ...state.avatarState, animation },
        }));
      },

      resetAvatarState: () => {
        set({ avatarState: createAvatarState() });
      },

      // Voice Recording Actions
      startRecording: () => {
        set((state) => ({
          voiceState: {
            ...state.voiceState,
            isRecording: true,
            error: null,
            transcription: "",
          },
        }));
      },

      stopRecording: () => {
        set((state) => ({
          voiceState: { ...state.voiceState, isRecording: false },
        }));
      },

      setVoiceProcessing: (isProcessing) => {
        set((state) => ({
          voiceState: { ...state.voiceState, isProcessing },
        }));
      },

      setTranscription: (transcription) => {
        set((state) => ({
          voiceState: { ...state.voiceState, transcription },
        }));
      },

      setVoiceError: (error) => {
        set((state) => ({
          voiceState: {
            ...state.voiceState,
            error,
            isRecording: false,
            isProcessing: false,
          },
        }));
      },

      clearVoiceError: () => {
        set((state) => ({
          voiceState: { ...state.voiceState, error: null },
        }));
      },

      // Audio Playback Actions
      setAudioPlaying: (isPlaying, audioUrl = null) => {
        set((state) => ({
          audioState: {
            ...state.audioState,
            isPlaying,
            currentAudioUrl: audioUrl || state.audioState.currentAudioUrl,
          },
        }));
      },

      addToAudioQueue: (audioUrl) => {
        set((state) => ({
          audioState: {
            ...state.audioState,
            queue: [...state.audioState.queue, audioUrl],
          },
        }));
      },

      removeFromAudioQueue: (audioUrl) => {
        set((state) => ({
          audioState: {
            ...state.audioState,
            queue: state.audioState.queue.filter((url) => url !== audioUrl),
          },
        }));
      },

      clearAudioQueue: () => {
        set((state) => ({
          audioState: { ...state.audioState, queue: [] },
        }));
      },

      setAudioVolume: (volume) => {
        set((state) => ({
          audioState: {
            ...state.audioState,
            volume: Math.max(0, Math.min(1, volume)),
          },
        }));
      },

      setAudioError: (error) => {
        set((state) => ({
          audioState: { ...state.audioState, error },
        }));
      },

      clearAudioError: () => {
        set((state) => ({
          audioState: { ...state.audioState, error: null },
        }));
      },

      // Settings Actions
      updateSettings: (updates) => {
        set((state) => ({
          settings: { ...state.settings, ...updates },
        }));
      },

      toggleVoiceEnabled: () => {
        set((state) => ({
          settings: {
            ...state.settings,
            voiceEnabled: !state.settings.voiceEnabled,
          },
        }));
      },

      // Complex Actions (combining multiple state updates)
      sendMessage: async (text) => {
        const state = get();

        // Add user message
        const userMessage = state.addMessage(text, "user");

        // Set loading state
        state.setLoading(true);
        state.setCurrentInput("");

        // Update avatar to thinking state
        state.updateAvatarState({
          emotion: "thinking",
          animation: "thinking",
          isSpeaking: false,
          isListening: false,
        });

        try {
          // Call Gemini API
          const response = await fetch("/api/chat", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              message: text,
              conversationHistory: state.messages.slice(-10), // Last 10 messages for context
              context: state.conversationId,
            }),
          });

          if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
          }

          const data = await response.json();

          // Add AI response
          const aiMessage = state.addMessage(data.response, "ai");

          // Update conversation ID if provided
          if (data.conversationId) {
            state.setConversationId(data.conversationId);
          }

          // ALWAYS generate voice response for AI messages
          try {
            // Update avatar to speaking state before generating audio
            state.updateAvatarState({
              emotion: "happy",
              animation: "speaking",
              isSpeaking: true,
              isListening: false,
            });

            // Generate and play audio response
            const audioResponse = await fetch("/api/voice", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                text: data.response,
                voiceSettings: {
                  stability: 0.5,
                  similarity_boost: 0.75,
                  style: 0.0,
                  use_speaker_boost: true,
                },
                modelId: "eleven_monolingual_v1",
                useCache: true,
              }),
            });

            if (audioResponse.ok) {
              const audioData = await audioResponse.json();

              if (audioData.success && audioData.audioUrl) {
                // Update message with audio URL
                state.updateMessage(aiMessage.id, {
                  audioUrl: audioData.audioUrl,
                });

                // Use fallback audio manager for better compatibility
                const audioManager = getFallbackAudioManager();

                // Set up audio callbacks for avatar animation
                audioManager.setCallbacks({
                  onPlayStart: (audioItem) => {
                    console.log("Audio playback started");
                    state.setAudioPlaying(true, audioItem.url);
                    state.updateAvatarState({
                      isSpeaking: true,
                      animation: "speaking",
                      emotion: "happy",
                    });
                  },
                  onPlayEnd: (audioItem) => {
                    console.log("Audio playback ended");
                    state.setAudioPlaying(false);
                    state.updateAvatarState({
                      isSpeaking: false,
                      animation: "idle",
                      emotion: "neutral",
                    });
                  },
                  onError: (error, audioItem) => {
                    console.error("Audio playback error:", error);
                    state.setAudioError(
                      error.message || "Audio playback failed"
                    );
                    state.setAudioPlaying(false);
                    state.updateAvatarState({
                      isSpeaking: false,
                      animation: "idle",
                      emotion: "neutral",
                    });
                  },
                });

                // Queue audio for playback
                await audioManager.queueAudio(audioData.audioUrl, {
                  text: data.response,
                  duration: audioData.duration,
                  cached: audioData.cached,
                });
              } else {
                throw new Error("Invalid audio response");
              }
            } else {
              throw new Error(`Audio API error: ${audioResponse.status}`);
            }
          } catch (voiceError) {
            console.error("Voice synthesis error:", voiceError);

            // Reset avatar to idle if voice fails
            state.updateAvatarState({
              emotion: "neutral",
              animation: "idle",
              isSpeaking: false,
            });

            // Still show the text response even if voice fails
            console.log(
              "Continuing with text-only response due to voice error"
            );
          }

          return aiMessage;
        } catch (error) {
          console.error("Error sending message:", error);

          // Add error message
          state.addMessage(
            "Sorry, I encountered an error processing your message. Please try again.",
            "ai"
          );

          // Reset avatar state
          state.updateAvatarState({
            emotion: "neutral",
            animation: "idle",
            isSpeaking: false,
            isListening: false,
          });

          throw error;
        } finally {
          state.setLoading(false);
        }
      },

      processVoiceInput: async (audioBlob) => {
        const state = get();

        if (!state.voiceState.isSupported) {
          throw new Error("Voice input is not supported in this browser");
        }

        state.setVoiceProcessing(true);
        state.updateAvatarState({
          isListening: true,
          animation: "listening",
        });

        try {
          // This will be implemented when we create the speech recognition integration
          // For now, simulate the process
          await new Promise((resolve) => setTimeout(resolve, 500));

          const transcription = "This is a simulated transcription";
          state.setTranscription(transcription);

          // Send the transcribed message
          await state.sendMessage(transcription);
        } catch (error) {
          console.error("Error processing voice input:", error);
          state.setVoiceError(error.message);
        } finally {
          state.setVoiceProcessing(false);
          state.updateAvatarState({
            isListening: false,
            animation: "idle",
          });
        }
      },

      playAudioResponse: async (audioUrl) => {
        const state = get();

        if (!audioUrl) return;

        state.setAudioPlaying(true, audioUrl);
        state.updateAvatarState({
          isSpeaking: true,
          animation: "speaking",
        });

        try {
          const audioManager = getAudioManager();

          // Set up audio manager callbacks
          audioManager.setCallbacks({
            onPlayStart: (audioItem) => {
              state.setAudioPlaying(true, audioItem.url);
              state.updateAvatarState({
                isSpeaking: true,
                animation: "speaking",
              });
            },
            onPlayEnd: (audioItem) => {
              state.setAudioPlaying(false);
              state.updateAvatarState({
                isSpeaking: false,
                animation: "idle",
              });
            },
            onError: (error, audioItem) => {
              console.error("Audio playback error:", error);
              state.setAudioError(error.message);
              state.setAudioPlaying(false);
              state.updateAvatarState({
                isSpeaking: false,
                animation: "idle",
              });
            },
            onTimeUpdate: (currentTime, duration, audioItem) => {
              // Update avatar animation based on audio progress
              // This can be used for more sophisticated lip-sync
              if (audioItem.metadata && audioItem.metadata.text) {
                // Calculate which part of the text is being spoken
                const progress = duration > 0 ? currentTime / duration : 0;
                const textLength = audioItem.metadata.text.length;
                const currentCharIndex = Math.floor(progress * textLength);

                // Update avatar with current speaking position
                state.updateAvatarState({
                  isSpeaking: true,
                  animation: "speaking",
                  speechProgress: progress,
                  currentTextIndex: currentCharIndex,
                });
              }
            },
          });

          // Queue the audio for playback
          await audioManager.queueAudio(audioUrl);
        } catch (error) {
          console.error("Error playing audio:", error);
          state.setAudioError(error.message);
          state.setAudioPlaying(false);
          state.updateAvatarState({
            isSpeaking: false,
            animation: "idle",
          });
        }
      },

      // Voice synthesis actions
      speakText: async (text, options = {}) => {
        const state = get();

        try {
          state.updateAvatarState({
            isSpeaking: true,
            animation: "speaking",
          });

          // Generate audio using voice API
          const response = await fetch("/api/voice", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              text,
              voiceSettings: {
                stability: 0.5,
                similarity_boost: 0.75,
                style: 0.0,
                use_speaker_boost: true,
                ...options.voiceSettings,
              },
              modelId: options.modelId || "eleven_monolingual_v1",
              useCache: options.useCache !== false,
            }),
          });

          if (response.ok) {
            const audioData = await response.json();

            if (audioData.success && audioData.audioUrl) {
              const audioManager = getFallbackAudioManager();

              audioManager.setCallbacks({
                onPlayStart: () => {
                  state.updateAvatarState({
                    isSpeaking: true,
                    animation: "speaking",
                  });
                },
                onPlayEnd: () => {
                  state.updateAvatarState({
                    isSpeaking: false,
                    animation: "idle",
                  });
                },
                onError: (error) => {
                  console.error("speakText audio error:", error);
                  state.updateAvatarState({
                    isSpeaking: false,
                    animation: "idle",
                  });
                },
              });

              await audioManager.queueAudio(audioData.audioUrl, { text });
              return true;
            }
          }

          throw new Error("Voice synthesis failed");
        } catch (error) {
          console.error("Error in speakText:", error);
          state.updateAvatarState({
            isSpeaking: false,
            animation: "idle",
          });
          return false;
        }
      },

      stopSpeaking: () => {
        const state = get();
        const audioManager = getFallbackAudioManager();

        audioManager.stop();
        state.setAudioPlaying(false);
        state.updateAvatarState({
          isSpeaking: false,
          animation: "idle",
        });
      },

      pauseAudio: () => {
        const audioManager = getFallbackAudioManager();
        audioManager.pause();

        set((state) => ({
          audioState: { ...state.audioState, isPlaying: false },
        }));
      },

      resumeAudio: () => {
        const audioManager = getFallbackAudioManager();
        audioManager.resume();

        set((state) => ({
          audioState: { ...state.audioState, isPlaying: true },
        }));
      },

      setAudioVolume: (volume) => {
        const audioManager = getFallbackAudioManager();
        audioManager.setVolume(volume);

        set((state) => ({
          audioState: { ...state.audioState, volume },
        }));
      },

      getAudioProgress: () => {
        const audioManager = getFallbackAudioManager();
        return audioManager.getCurrentProgress();
      },

      getAudioLoadingState: () => {
        // Fallback audio manager doesn't have loading state, return default
        return { isLoading: false, canPlay: true, buffered: 1 };
      },

      // Utility Actions
      resetStore: () => {
        set({
          messages: [],
          isLoading: false,
          currentInput: "",
          conversationId: null,
          avatarState: createAvatarState(),
          voiceState: createVoiceState(),
          audioState: createAudioState(),
          settings: {
            voiceEnabled: true,
            autoPlay: true,
            theme: "classroom",
            avatarModel: "default",
          },
        });
      },

      // Selectors (computed values)
      getLastMessage: () => {
        const { messages } = get();
        return messages[messages.length - 1] || null;
      },

      getMessagesByType: (sender) => {
        const { messages } = get();
        return messages.filter((msg) => msg.sender === sender);
      },

      hasActiveAudio: () => {
        const { audioState } = get();
        return audioState.isPlaying || audioState.queue.length > 0;
      },

      canSendMessage: () => {
        const { isLoading, currentInput, voiceState } = get();
        return (
          !isLoading &&
          !voiceState.isProcessing &&
          currentInput.trim().length > 0
        );
      },
    }),
    {
      name: "chat-store", // Name for devtools
      partialize: (state) => ({
        messages: state.messages,
        settings: state.settings,
        conversationId: state.conversationId,
      }), // Only persist certain parts of the state
    }
  )
);

// Export individual selectors for better performance
export const useMessages = () => useChatStore((state) => state.messages);
export const useIsLoading = () => useChatStore((state) => state.isLoading);
export const useAvatarState = () => useChatStore((state) => state.avatarState);
export const useVoiceState = () => useChatStore((state) => state.voiceState);
export const useAudioState = () => useChatStore((state) => state.audioState);
export const useSettings = () => useChatStore((state) => state.settings);

// Export action selectors with proper memoization
export const useChatActions = () => useChatStore((state) => state.sendMessage);
export const useAddMessage = () => useChatStore((state) => state.addMessage);
export const useClearMessages = () =>
  useChatStore((state) => state.clearMessages);
export const useSetCurrentInput = () =>
  useChatStore((state) => state.setCurrentInput);

export const useAvatarActions = () =>
  useChatStore((state) => state.updateAvatarState);
export const useSetAvatarEmotion = () =>
  useChatStore((state) => state.setAvatarEmotion);
export const useSetAvatarAnimation = () =>
  useChatStore((state) => state.setAvatarAnimation);
export const useResetAvatarState = () =>
  useChatStore((state) => state.resetAvatarState);

export const useVoiceActions = () =>
  useChatStore((state) => state.startRecording);
export const useStopRecording = () =>
  useChatStore((state) => state.stopRecording);
export const useProcessVoiceInput = () =>
  useChatStore((state) => state.processVoiceInput);
export const useSetVoiceError = () =>
  useChatStore((state) => state.setVoiceError);
export const useClearVoiceError = () =>
  useChatStore((state) => state.clearVoiceError);

export const useAudioActions = () =>
  useChatStore((state) => state.playAudioResponse);
export const useSetAudioVolume = () =>
  useChatStore((state) => state.setAudioVolume);
export const useAddToAudioQueue = () =>
  useChatStore((state) => state.addToAudioQueue);
export const useClearAudioQueue = () =>
  useChatStore((state) => state.clearAudioQueue);

// Voice synthesis actions
export const useSpeakText = () => useChatStore((state) => state.speakText);
export const useStopSpeaking = () =>
  useChatStore((state) => state.stopSpeaking);

// Audio control actions
export const usePauseAudio = () => useChatStore((state) => state.pauseAudio);
export const useResumeAudio = () => useChatStore((state) => state.resumeAudio);
export const useAudioVolume = () =>
  useChatStore((state) => state.setAudioVolume);
export const useGetAudioProgress = () =>
  useChatStore((state) => state.getAudioProgress);
export const useGetAudioLoadingState = () =>
  useChatStore((state) => state.getAudioLoadingState);
