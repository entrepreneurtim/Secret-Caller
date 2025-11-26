import express from 'express';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import cors from 'cors';
import dotenv from 'dotenv';
import { handleMediaStream } from './services/stream-bridge';
import { handleCallInitiation } from './routes/call';
import { handleTwiML } from './routes/twiml';

dotenv.config();

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server });

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.post('/call', handleCallInitiation);
app.post('/twiml', handleTwiML);

import { clientManager } from './services/client-manager';

// ... (imports)

// WebSocket handling
wss.on('connection', (ws, req) => {
    console.log('New WebSocket connection');

    const path = req.url;

    if (path === '/media-stream') {
        handleMediaStream(ws);
    } else if (path === '/client-stream') {
        clientManager.addClient(ws);
    } else {
        ws.close();
    }
});

const PORT = process.env.PORT || 8080;

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
