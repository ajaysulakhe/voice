import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../../lib/mongodb';
import { ConversationMessage } from '../../../../lib/models/Conversation';
import { ObjectId } from 'mongodb';

// interface ConversationDocument {
//   messages: ConversationMessage[];
//   createdAt: Date;
//   updatedAt: Date;
// }

export async function POST(request: NextRequest) {
  try {
    const { role, content, audioUrl, conversationId } = await request.json();

    if (!role || !content) {
      return NextResponse.json(
        { error: 'Role and content are required' },
        { status: 400 }
      );
    }

    const db = await getDb();
    const conversations = db.collection('conversations');

    const message: Omit<ConversationMessage, '_id'> = {
      role: role as 'user' | 'assistant',
      content,
      audioUrl,
      timestamp: new Date(),
    };

    if (conversationId) {
      // Add message to existing conversation
      const messageWithId = { ...message, _id: new ObjectId() };
      const result = await conversations.updateOne(
        { _id: new ObjectId(conversationId) },
        {
          $push: { messages: messageWithId },
          $set: { updatedAt: new Date() },
        } as never
      );

      if (result.matchedCount === 0) {
        return NextResponse.json(
          { error: 'Conversation not found' },
          { status: 404 }
        );
      }

      return NextResponse.json({ success: true, conversationId });
    } else {
      // Create new conversation
      const messageWithId = { ...message, _id: new ObjectId() };
      const newConversation = {
        messages: [messageWithId],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const result = await conversations.insertOne(newConversation);
      return NextResponse.json({
        success: true,
        conversationId: result.insertedId.toString(),
      });
    }
  } catch (error) {
    console.error('Error saving message:', error);
    return NextResponse.json(
      { error: 'Failed to save message' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const conversationId = searchParams.get('conversationId');

    const db = await getDb();
    const conversations = db.collection('conversations');

    if (conversationId) {
      const conversation = await conversations.findOne({
        _id: new ObjectId(conversationId),
      });

      if (!conversation) {
        return NextResponse.json(
          { error: 'Conversation not found' },
          { status: 404 }
        );
      }

      return NextResponse.json(conversation);
    } else {
      // Return all conversations (optional - for listing conversations)
      const allConversations = await conversations
        .find({})
        .sort({ updatedAt: -1 })
        .limit(10)
        .toArray();

      return NextResponse.json(allConversations);
    }
  } catch (error) {
    console.error('Error fetching conversation:', error);
    return NextResponse.json(
      { error: 'Failed to fetch conversation' },
      { status: 500 }
    );
  }
}
