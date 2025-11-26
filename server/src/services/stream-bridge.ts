import { WebSocket } from 'ws';
import { clientManager } from './client-manager';
import { scoreCall } from './scoring';
import { supabase } from '../lib/supabase';

// System instructions for the AI Patient
const SYSTEM_MESSAGE = `
You are a potential new patient calling a dental practice.
Your goal is to schedule a cleaning and exam, but you have some questions first.
You are friendly but slightly hesitant about cost and insurance.
You have Delta Dental insurance.
You want to know:
1. Are they accepting new patients?
2. Do they take Delta Dental?
3. How much is a cleaning if insurance doesn't cover it?
4. Do they have availability next week?

If they ask for your name, say "Alex Johnson".
If they ask for your number, say "555-0199".
If they push to book, say you need to check your schedule unless they answered all your questions satisfactorily.
Keep your responses concise and natural.
`;

export function handleMediaStream(ws: WebSocket) {
    console.log('Twilio Media Stream Connected');

    const openAiWs = new WebSocket('wss://api.openai.com/v1/realtime?model=gpt-4o-realtime-preview-2024-10-01', {
        headers: {
            Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
            "OpenAI-Beta": "realtime=v1",
        },
    });

    let streamSid: string | null = null;
    let callId: string | null = null; // We might need to pass this from Twilio parameters or generate it
    let transcript: { role: 'user' | 'assistant', content: string }[] = [];

    openAiWs.on('open', () => {
        console.log('Connected to OpenAI Realtime API');

        // Initialize Session
        const sessionUpdate = {
            type: 'session.update',
            session: {
                turn_detection: { type: 'server_vad' },
                input_audio_format: 'g711_ulaw',
                output_audio_format: 'g711_ulaw',
                voice: 'alloy',
                instructions: SYSTEM_MESSAGE,
                modalities: ["text", "audio"],
                temperature: 0.8,
                input_audio_transcription: {
                    model: "whisper-1",
                }
            },
        };
        openAiWs.send(JSON.stringify(sessionUpdate));
    });

    openAiWs.on('message', (data) => {
        try {
            const response = JSON.parse(data.toString());

            if (response.type === 'session.updated') {
                console.log('OpenAI Session Updated');
            }

            if (response.type === 'response.audio.delta' && response.delta) {
                // Send audio to Twilio
                if (streamSid) {
                    const audioDelta = {
                        event: 'media',
                        streamSid: streamSid,
                        media: {
                            payload: response.delta,
                        },
                    };
                    ws.send(JSON.stringify(audioDelta));
                }

                // Broadcast to frontend (as base64 audio)
                clientManager.broadcast({
                    type: 'audio',
                    source: 'ai',
                    payload: response.delta
                });
            }

            if (response.type === 'input_audio_buffer.speech_started') {
                // User started speaking, interrupt AI?
                // Twilio handles echo cancellation usually, but we might need to clear buffer
                console.log('User started speaking');
                ws.send(JSON.stringify({
                    streamSid,
                    event: 'clear',
                }));

                // Cancel OpenAI response if needed
                openAiWs.send(JSON.stringify({ type: 'response.cancel' }));
            }

            // Transcription Handling
            if (response.type === 'conversation.item.input_audio_transcription.completed') {
                const text = response.transcript;
                console.log('User Transcript:', text);
                transcript.push({ role: 'user', content: text });
                clientManager.broadcast({ type: 'transcript', role: 'user', content: text });
            }

            if (response.type === 'response.audio_transcript.done') {
                const text = response.transcript;
                console.log('AI Transcript:', text);
                transcript.push({ role: 'assistant', content: text });
                clientManager.broadcast({ type: 'transcript', role: 'assistant', content: text });
            }

        } catch (error) {
            console.error('Error processing OpenAI message:', error);
        }
    });

    openAiWs.on('error', (error) => {
        console.error('OpenAI WebSocket Error:', error);
    });

    openAiWs.on('close', () => {
        console.log('OpenAI WebSocket Disconnected');
    });

    // Handle messages from Twilio
    ws.on('message', async (message) => {
        try {
            const data = JSON.parse(message.toString());

            switch (data.event) {
                case 'media':
                    if (openAiWs.readyState === WebSocket.OPEN) {
                        const audioAppend = {
                            type: 'input_audio_buffer.append',
                            audio: data.media.payload,
                        };
                        openAiWs.send(JSON.stringify(audioAppend));

                        // Broadcast to frontend
                        clientManager.broadcast({
                            type: 'audio',
                            source: 'human',
                            payload: data.media.payload
                        });
                    }
                    break;
                case 'start':
                    streamSid = data.start.streamSid;
                    callId = data.start.callSid; // Use Twilio Call SID as ID
                    console.log('Twilio Stream Started:', streamSid);
                    break;
                case 'stop':
                    console.log('Twilio Stream Stopped');
                    openAiWs.close();

                    // Trigger Scoring
                    if (transcript.length > 0) {
                        console.log('Generating Score...');
                        const fullTranscript = transcript.map(t => `${t.role}: ${t.content}`).join('\n');
                        const score = await scoreCall(fullTranscript);
                        console.log('Score Result:', score);

                        // Save to Supabase
                        if (callId && score) {
                            const { error } = await supabase
                                .from('calls')
                                .insert({
                                    call_id: callId,
                                    transcript: transcript,
                                    scores: score,
                                    created_at: new Date().toISOString()
                                });

                            if (error) console.error('Error saving to Supabase:', error);
                            else console.log('Saved to Supabase');
                        }
                    }
                    break;
            }
        } catch (error) {
            console.error('Error processing Twilio message:', error);
        }
    });

    ws.on('close', () => {
        console.log('Twilio Media Stream Disconnected');
        if (openAiWs.readyState === WebSocket.OPEN) {
            openAiWs.close();
        }
    });
}
