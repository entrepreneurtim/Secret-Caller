import { WebSocket } from 'ws';

class ClientManager {
    private clients: Set<WebSocket> = new Set();

    addClient(ws: WebSocket) {
        this.clients.add(ws);
        console.log('Client connected. Total clients:', this.clients.size);

        ws.on('close', () => {
            this.clients.delete(ws);
            console.log('Client disconnected. Total clients:', this.clients.size);
        });
    }

    broadcast(data: any) {
        const message = JSON.stringify(data);
        for (const client of this.clients) {
            if (client.readyState === WebSocket.OPEN) {
                client.send(message);
            }
        }
    }
}

export const clientManager = new ClientManager();
