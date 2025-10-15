# Environment Setup Guide

## Required Environment Variables

Create a `.env.local` file in the root directory (`my-app/.env.local`) with the following variables:

```env
# OpenAI API Key - Get this from https://platform.openai.com/api-keys
OPENAI_API_KEY=sk-your-openai-api-key-here

# MongoDB Connection String
# For local MongoDB:
MONGODB_URI=mongodb://localhost:27017/voice-assistant

# For MongoDB Atlas (cloud):
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/voice-assistant

# Next.js URL (usually localhost for development)
NEXTAUTH_URL=http://localhost:3000

# Optional: NextAuth secret for production
NEXTAUTH_SECRET=your-random-secret-string-here
```

## Getting Your OpenAI API Key

1. Go to [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. Sign in or create an account
3. Click "Create new secret key"
4. Copy the key and add it to your `.env.local` file

## MongoDB Setup Options

### Option 1: Local MongoDB
1. Install MongoDB locally: [https://docs.mongodb.com/manual/installation/](https://docs.mongodb.com/manual/installation/)
2. Start MongoDB service
3. Use `MONGODB_URI=mongodb://localhost:27017/voice-assistant`

### Option 2: MongoDB Atlas (Cloud - Recommended)
1. Go to [https://cloud.mongodb.com/](https://cloud.mongodb.com/)
2. Create a free account and cluster
3. Create a database user
4. Get your connection string
5. Use your connection string as `MONGODB_URI`

## Testing Your Setup

1. Start the development server: `npm run dev`
2. Open http://localhost:3000
3. Check the browser console for any errors
4. Try clicking the microphone button to test speech recognition

## Common Issues

- **"OPENAI_API_KEY is not defined"**: Make sure your `.env.local` file is in the correct location and has the right variable name
- **MongoDB connection errors**: Verify your MongoDB is running and the URI is correct
- **Microphone permissions**: Make sure to allow microphone access when prompted by the browser
