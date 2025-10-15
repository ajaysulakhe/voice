'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ConversationMessage } from '@/types/Conversation';

const SimpleVoiceAssistant: React.FC = () => {
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAIPlaying, setIsAIPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  // Scroll to bottom when new messages are added
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
          setIsRecording(true);
          setIsTranscribing(true);
        };

        recognition.onresult = (event) => {
          let finalTranscript = '';
          let interimTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += transcript;
            } else {
              interimTranscript += transcript;
            }
          }

          // Show real-time transcription as user speaks
          setTranscription(finalTranscript || interimTranscript);
        };

        recognition.onend = () => {
          setIsRecording(false);
          setIsTranscribing(false);
        };

        recognition.onerror = (event) => {
          console.error('Speech recognition error:', event.error);
          setIsRecording(false);
          setIsTranscribing(false);
          setError(`Speech recognition error: ${event.error}`);
        };

        recognitionRef.current = recognition;
      } else {
        setError('Speech recognition not supported in this browser. Please use Chrome or Edge.');
      }
    }
  }, []);

  const startRecording = () => {
    if (recognitionRef.current && !isRecording && !isProcessing && !isAIPlaying) {
      setTranscription('');
      setError(null);
      recognitionRef.current.start();
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current && isRecording) {
      recognitionRef.current.stop();
    }
  };

  const handleCancel = () => {
    setTranscription('');
    if (isRecording) {
      stopRecording();
    }
  };

  const handleSend = async () => {
    if (!transcription.trim()) return;

    // Stop recording when Send is clicked
    if (isRecording) {
      stopRecording();
    }

    const userMessage: ConversationMessage = {
      _id: `user-${Date.now()}`,
      role: 'user',
      content: transcription,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsProcessing(true);

    try {
      // Save user message to database
      const response = await fetch('/api/conversations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          role: 'user',
          content: transcription,
          conversationId,
        }),
      });

      const result = await response.json();
      if (result.success && !conversationId) {
        setConversationId(result.conversationId);
      }

      // Get AI response
      const aiResponse = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: transcription,
          conversationId: conversationId || result.conversationId,
        }),
      });

      const aiResult = await aiResponse.json();
      
      if (aiResult.success) {
        const assistantMessage: ConversationMessage = {
          _id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: aiResult.response,
          audioUrl: aiResult.audioUrl,
          timestamp: new Date(),
        };

        setMessages(prev => [...prev, assistantMessage]);

        // Play audio response if available
        if (aiResult.audioUrl) {
          try {
            const audio = new Audio();
            audio.src = aiResult.audioUrl;
            
            // Disable recording while AI is speaking
            audio.addEventListener('play', () => {
              setIsAIPlaying(true);
              if (isRecording) {
                stopRecording();
              }
            });
            
            // Re-enable recording after AI finishes speaking
            audio.addEventListener('ended', () => {
              setIsAIPlaying(false);
            });
            
            audio.addEventListener('error', () => {
              setIsAIPlaying(false);
            });
            
            audio.play();
          } catch (error) {
            console.error('Error playing audio:', error);
            setIsAIPlaying(false);
          }
        }
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setError('Failed to send message');
    } finally {
      setIsProcessing(false);
      setTranscription('');
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow-sm p-4 border-b">
        <h1 className="text-2xl font-bold text-gray-800">Voice Assistant</h1>
        <p className="text-sm text-gray-600 mt-1">
          Real-time speech recognition with AI responses
        </p>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4">
          <p className="font-bold">Error</p>
          <p>{error}</p>
        </div>
      )}

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-500 mt-8">
            <p>Start a conversation by clicking the microphone button below!</p>
            <p className="text-sm mt-2">
              Your speech will be transcribed in real-time as you speak.
            </p>
          </div>
        )}
        
        {messages.map((message) => (
          <div
            key={message._id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                message.role === 'user'
                  ? 'bg-blue-500 text-white'
                  : 'bg-white text-gray-800 border'
              }`}
            >
              <p className="text-sm">{message.content}</p>
              <p className="text-xs opacity-70 mt-1">
                {new Date(message.timestamp).toLocaleTimeString()}
              </p>
            </div>
          </div>
        ))}
        
        {isProcessing && (
          <div className="flex justify-start">
            <div className="bg-white text-gray-800 border px-4 py-2 rounded-lg">
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600"></div>
                <span className="text-sm">AI is thinking...</span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Voice Input Area */}
      <div className="bg-white border-t p-4">
        {/* Real-time Transcription Display */}
        {transcription && (
          <div className="mb-4 p-3 bg-gray-50 rounded-lg border">
            <p className="text-sm text-gray-600 mb-2">
              {isTranscribing ? 'Listening... (speaking in real-time)' : 'Transcribed:'}
            </p>
            <p className="text-gray-800">{transcription}</p>
            
            {/* Send/Cancel Buttons */}
            <div className="flex space-x-2 mt-3">
              <button
                onClick={handleSend}
                disabled={isProcessing || !transcription.trim()}
                className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Send
              </button>
              <button
                onClick={handleCancel}
                disabled={isProcessing}
                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Voice Recording Button */}
        <div className="flex justify-center">
          <button
            onClick={isRecording ? stopRecording : startRecording}
            disabled={isProcessing || isAIPlaying}
            className={`w-16 h-16 rounded-full flex items-center justify-center text-white transition-all duration-200 ${
              isRecording
                ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                : isProcessing || isAIPlaying
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-blue-500 hover:bg-blue-600'
            }`}
          >
            {isRecording ? (
              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                <rect x="4" y="4" width="12" height="12" rx="2" />
              </svg>
            ) : (
              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
              </svg>
            )}
          </button>
        </div>
        
        <p className="text-center text-sm text-gray-500 mt-2">
          {isRecording 
            ? 'Recording... Click to stop' 
            : isProcessing 
            ? 'AI is responding... Please wait'
            : isAIPlaying
            ? 'AI is speaking... Please wait'
            : 'Click to start recording'
          }
        </p>
      </div>
    </div>
  );
};

export default SimpleVoiceAssistant;
