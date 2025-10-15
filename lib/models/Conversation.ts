import { ObjectId } from 'mongodb';

export interface ConversationMessage {
  _id: ObjectId | string; // Allow string for client-side temporary IDs
  role: 'user' | 'assistant';
  content: string;
  audioUrl?: string;
  timestamp: Date;
}

export interface Conversation {
  _id: ObjectId;
  messages: ConversationMessage[];
  createdAt: Date;
  updatedAt: Date;
}
