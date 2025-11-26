import { Request, Response } from 'express';
import VoiceResponse from 'twilio/lib/twiml/VoiceResponse';

export function handleTwiML(req: Request, res: Response) {
    const response = new VoiceResponse();
    const connect = response.connect();
    const stream = connect.stream({
        url: `wss://${req.headers.host}/media-stream`,
    });

    // Optional: Add parameters to the stream
    // stream.parameter({ name: 'aCustomParameter', value: 'foo' });

    res.type('text/xml');
    res.send(response.toString());
}
