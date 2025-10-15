import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { message, conversationId } = await request.json();

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    // Get AI text response
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful voice assistant. Keep your responses conversational and concise, suitable for voice interaction.',
        },
        {
          role: 'user',
          content: message,
        },
      ],
      max_tokens: 150,
      temperature: 0.7,
    });

    const aiResponse = completion.choices[0]?.message?.content;

    if (!aiResponse) {
      return NextResponse.json(
        { error: 'No response from AI' },
        { status: 500 }
      );
    }

    // Generate speech from the response
    let audioUrl = null;
    try {
      const speechResponse = await openai.audio.speech.create({
        model: 'tts-1',
        voice: 'alloy',
        input: aiResponse,
        response_format: 'mp3',
      });

      // Convert the audio buffer to a base64 data URL
      const audioBuffer = await speechResponse.arrayBuffer();
      const base64Audio = Buffer.from(audioBuffer).toString('base64');
      audioUrl = `data:audio/mp3;base64,${base64Audio}`;
    } catch (error) {
      console.error('Error generating speech:', error);
      // Continue without audio if speech generation fails
    }

    // Save assistant message to database
    try {
      await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/conversations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          role: 'assistant',
          content: aiResponse,
          audioUrl,
          conversationId,
        }),
      });
    } catch (error) {
      console.error('Error saving assistant message:', error);
      // Continue even if database save fails
    }

    return NextResponse.json({
      success: true,
      response: aiResponse,
      audioUrl,
    });
  } catch (error) {
    console.error('Error in chat API:', error);
    return NextResponse.json(
      { error: 'Failed to process message' },
      { status: 500 }
    );
  }
}
