import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { practiceName, phoneNumber } = body;

        if (!practiceName || !phoneNumber) {
            return NextResponse.json(
                { error: 'Practice name and phone number are required' },
                { status: 400 }
            );
        }

        const serverUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:8080';

        const response = await fetch(`${serverUrl}/call`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ practiceName, phoneNumber }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to initiate call');
        }

        const data = await response.json();

        return NextResponse.json({ success: true, callId: data.callId });
    } catch (error: any) {
        console.error('Error starting test:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: 500 }
        );
    }
}
