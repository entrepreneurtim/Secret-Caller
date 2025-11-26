import { Request, Response } from 'express';
import { Twilio } from 'twilio';

export async function handleCallInitiation(req: Request, res: Response) {
    try {
        const { phoneNumber, practiceName } = req.body;

        if (!phoneNumber) {
            return res.status(400).json({ error: 'Phone number is required' });
        }

        const client = new Twilio(
            process.env.TWILIO_ACCOUNT_SID,
            process.env.TWILIO_AUTH_TOKEN
        );

        const serverUrl = process.env.SERVER_URL || `https://${req.headers.host}`;

        const call = await client.calls.create({
            to: phoneNumber,
            from: process.env.TWILIO_PHONE_NUMBER!,
            url: `${serverUrl}/twiml`,
        });

        res.json({ success: true, callId: call.sid, message: 'Call initiated' });
    } catch (error) {
        console.error('Error initiating call:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
}
