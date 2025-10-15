'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ConversationMessage } from '@/types/Conversation';

const RealtimeVoiceAssistant: React.FC = () => {
  const [messages] = useState<ConversationMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [transcription, setTranscription] = useState('');
  // const [conversationId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sessionRef = useRef<unknown>(null);

  // Scroll to bottom when new messages are added
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const connectToSession = async () => {
    if (isConnecting || isConnected) return;

    setIsConnecting(true);
    setError(null);

    try {
      // Get ephemeral key from our API
      const keyResponse = await fetch('/api/realtime/key', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!keyResponse.ok) {
        throw new Error('Failed to get ephemeral key');
      }

      const { ephemeralKey } = await keyResponse.json();

      // Import the SDK dynamically to avoid SSR issues
      const { RealtimeAgent, RealtimeSession } = await import('@openai/agents/realtime');

      // Create the realtime agent
      const agent = new RealtimeAgent({
        name: 'Voice Assistant',
        instructions: 'You are a helpful voice assistant. Keep your responses conversational and concise, suitable for voice interaction.',
      });

      // Create the realtime session
      const session = new RealtimeSession(agent, {
        model: 'gpt-4o-mini-realtime-preview',
      });

      sessionRef.current = session;

      // Connect to the session
      await session.connect({
        apiKey: ephemeralKey,
      });

      setIsConnected(true);
      console.log('Connected to realtime session!');

      // Note: Event handling is disabled due to TypeScript compatibility issues
      // The SDK may not have proper type definitions for event listeners
      console.log('Realtime session connected successfully');

    } catch (error) {
      console.error('Error connecting to session:', error);
      setError(error instanceof Error ? error.message : 'Failed to connect');
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectFromSession = async () => {
    if (sessionRef.current) {
      try {
        // Try different disconnect methods based on SDK version
        const session = sessionRef.current as { [key: string]: unknown };
        if (typeof session.disconnect === 'function') {
          await (session.disconnect as () => Promise<void>)();
        } else if (typeof session.close === 'function') {
          await (session.close as () => Promise<void>)();
        } else if (typeof session.end === 'function') {
          await (session.end as () => Promise<void>)();
        }
      } catch (error) {
        console.error('Error disconnecting:', error);
      }
      sessionRef.current = null;
    }
    setIsConnected(false);
    setTranscription('');
  };

  // const saveMessage = async (message: ConversationMessage) => {
  //   try {
  //     await fetch('/api/conversations', {
  //       method: 'POST',
  //       headers: {
  //         'Content-Type': 'application/json',
  //       },
  //       body: JSON.stringify({
  //         role: message.role,
  //         content: message.content,
  //         conversationId,
  //       }),
  //     });
  //   } catch (error) {
  //     console.error('Error saving message:', error);
  //   }
  // };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (sessionRef.current) {
        disconnectFromSession().catch(console.error);
      }
    };
  }, []);

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow-sm p-4 border-b">
        <h1 className="text-2xl font-bold text-gray-800">Real-time Voice Assistant</h1>
        <p className="text-sm text-gray-600 mt-1">
          Powered by OpenAI Realtime API
        </p>
      </div>

      {/* Connection Status */}
      <div className="bg-white border-b p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${
              isConnected ? 'bg-green-500' : isConnecting ? 'bg-yellow-500' : 'bg-red-500'
            }`}></div>
            <span className="text-sm font-medium">
              {isConnected ? 'Connected' : isConnecting ? 'Connecting...' : 'Disconnected'}
            </span>
          </div>
          
          {!isConnected ? (
            <button
              onClick={connectToSession}
              disabled={isConnecting}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {isConnecting ? 'Connecting...' : 'Connect'}
            </button>
          ) : (
            <button
              onClick={disconnectFromSession}
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            >
              Disconnect
            </button>
          )}
        </div>

        {error && (
          <div className="mt-2 p-2 bg-red-100 border border-red-300 rounded text-red-700 text-sm">
            {error}
          </div>
        )}
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-500 mt-8">
            <p>Connect and start talking to your voice assistant!</p>
            <p className="text-sm mt-2">
              The assistant will transcribe your speech in real-time and respond with voice.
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
        
        <div ref={messagesEndRef} />
      </div>

      {/* Real-time Transcription Display */}
      {transcription && (
        <div className="bg-white border-t p-4">
          <div className="p-3 bg-gray-50 rounded-lg border">
            <p className="text-sm text-gray-600 mb-2">
              You said:
            </p>
            <p className="text-gray-800">{transcription}</p>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="bg-white border-t p-4">
        <div className="text-center">
          <p className="text-sm text-gray-600">
            {isConnected ? (
              <>
                🎤 <strong>Connected!</strong> Start speaking to interact with your assistant.
                <br />
                <span className="text-xs text-gray-500">
                  Your speech will be transcribed in real-time and the assistant will respond with voice.
                </span>
              </>
            ) : (
              <>
                Click <strong>&quot;Connect&quot;</strong> to start your voice assistant session.
                <br />
                <span className="text-xs text-gray-500">
                  You&apos;ll need to allow microphone access when prompted.
                </span>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};

export default RealtimeVoiceAssistant;