import { NextResponse } from 'next/server';

export async function POST() {
  try {
    // For now, we'll use a direct API call to generate the ephemeral key
    // In production, you should implement this on your backend server
    const response = await fetch('https://api.openai.com/v1/realtime/client_secrets', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer sk-proj-x5076000000000000000000000000000000000000000000000000000000000000`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        session: {
          type: 'realtime',
          model: 'gpt-4o-mini-realtime-preview',
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return NextResponse.json({
      success: true,
      ephemeralKey: data.value,
    });
  } catch (error) {
    console.error('Error generating ephemeral key:', error);
    return NextResponse.json(
      { error: 'Failed to generate ephemeral key' },
      { status: 500 }
    );
  }
}
