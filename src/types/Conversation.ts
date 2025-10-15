// Client-side version of ConversationMessage without MongoDB imports
export interface ConversationMessage {
  _id: string;
  role: 'user' | 'assistant';
  content: string;
  audioUrl?: string;
  timestamp: Date;
}
