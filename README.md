# Voice Assistant - Next.js App

A real-time voice assistant built with Next.js, OpenAI's API, and MongoDB. This application allows users to interact with an AI assistant through voice commands and receive both text and speech responses.

## Features

- 🎤 Real-time speech-to-text transcription
- 🤖 AI-powered responses using OpenAI GPT-3.5-turbo
- 🔊 Text-to-speech responses using OpenAI TTS
- 💬 Chat interface with message history
- 🗄️ MongoDB integration for conversation storage
- 📱 Responsive design with Tailwind CSS

## Prerequisites

- Node.js 18+ 
- MongoDB (local or cloud)
- OpenAI API key

## Installation

1. Clone the repository and navigate to the project directory:
```bash
cd my-app
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env.local` file in the root directory with the following variables:
```env
OPENAI_API_KEY=your_openai_api_key_here
MONGODB_URI=mongodb://localhost:27017/voice-assistant
NEXTAUTH_URL=http://localhost:3000
```

4. Make sure MongoDB is running:
- For local MongoDB: Start your MongoDB service
- For MongoDB Atlas: Use your connection string in `MONGODB_URI`

## Usage

1. Start the development server:
```bash
npm run dev
```

2. Open [http://localhost:3000](http://localhost:3000) in your browser

3. Allow microphone permissions when prompted

4. Click the microphone button to start recording your voice

5. Speak your message - you'll see real-time transcription

6. Use "Send" to send the message to the AI or "Cancel" to clear the transcription

7. The AI will respond with both text and speech

## Project Structure

```
my-app/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── chat/           # AI chat endpoint
│   │   │   └── conversations/  # MongoDB conversation storage
│   │   ├── layout.tsx
│   │   └── page.tsx           # Main page with VoiceAssistant
│   ├── components/
│   │   └── VoiceAssistant.tsx # Main voice assistant component
│   ├── lib/
│   │   ├── mongodb.ts         # MongoDB connection
│   │   └── models/
│   │       └── Conversation.ts # Type definitions
│   └── types/
│       └── global.d.ts        # TypeScript declarations
├── public/                    # Static assets
└── package.json
```

## API Endpoints

### POST /api/chat
Sends a message to the AI and returns both text and speech responses.

**Request:**
```json
{
  "message": "Hello, how are you?",
  "conversationId": "optional-conversation-id"
}
```

**Response:**
```json
{
  "success": true,
  "response": "Hello! I'm doing well, thank you for asking.",
  "audioUrl": "data:audio/mp3;base64,..."
}
```

### POST /api/conversations
Saves a message to the MongoDB conversations collection.

**Request:**
```json
{
  "role": "user",
  "content": "Hello",
  "audioUrl": "optional-audio-url",
  "conversationId": "optional-conversation-id"
}
```

### GET /api/conversations?conversationId=xxx
Retrieves conversation history by ID.

## Database Schema

### Conversations Collection
```typescript
{
  _id: ObjectId,
  messages: [
    {
      _id: ObjectId,
      role: "user" | "assistant",
      content: string,
      audioUrl?: string,
      timestamp: Date
    }
  ],
  createdAt: Date,
  updatedAt: Date
}
```

## Browser Compatibility

This application uses the Web Speech API for speech recognition. It's supported in:
- Chrome/Chromium browsers
- Edge
- Safari (limited support)

For the best experience, use Chrome or Edge.

## Troubleshooting

### Microphone not working
- Ensure microphone permissions are granted
- Check if another application is using the microphone
- Try refreshing the page

### Speech recognition not working
- Make sure you're using a supported browser (Chrome/Edge recommended)
- Check your internet connection
- Verify microphone permissions

### MongoDB connection issues
- Ensure MongoDB is running
- Check your `MONGODB_URI` in `.env.local`
- Verify database permissions

### OpenAI API errors
- Verify your `OPENAI_API_KEY` is correct
- Check your OpenAI account has sufficient credits
- Ensure the API key has the necessary permissions

## Development

### Running tests
```bash
npm run lint
```

### Building for production
```bash
npm run build
npm start
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is for educational purposes as part of a school project.