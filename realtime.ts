import { EventEmitter } from 'events';
import { NextApiResponse } from 'next';

class RealtimeManager extends EventEmitter {
  private static instance: RealtimeManager;
  private clients: Map<string, NextApiResponse> = new Map();

  private constructor() {
    super();
    this.setMaxListeners(100);
  }

  static getInstance(): RealtimeManager {
    if (!RealtimeManager.instance) {
      RealtimeManager.instance = new RealtimeManager();
    }
    return RealtimeManager.instance;
  }

  addClient(clientId: string, response: NextApiResponse): void {
    this.clients.set(clientId, response);

    // Set headers for Server-Sent Events
    response.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Cache-Control',
    });

    // Send initial connection message
    response.write(`data: ${JSON.stringify({ type: 'connected', message: 'Real-time connection established' })}\n\n`);

    // Handle client disconnect
    response.on('close', () => {
      this.clients.delete(clientId);
      this.emit('clientDisconnected', clientId);
    });
  }

  removeClient(clientId: string): void {
    const response = this.clients.get(clientId);
    if (response) {
      response.end();
      this.clients.delete(clientId);
    }
  }

  broadcast(event: string, data: any): void {
    const message = `data: ${JSON.stringify({ type: event, data, timestamp: new Date().toISOString() })}\n\n`;

    for (const [clientId, response] of this.clients) {
      try {
        response.write(message);
      } catch (error) {
        // Client might be disconnected, remove them
        this.removeClient(clientId);
      }
    }
  }

  getClientCount(): number {
    return this.clients.size;
  }
}

export const realtimeManager = RealtimeManager.getInstance();

// Enhanced database functions with real-time updates
export function emitRealtimeUpdate(event: string, data: any): void {
  realtimeManager.broadcast(event, data);
}
