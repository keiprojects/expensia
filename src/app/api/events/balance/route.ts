import { NextRequest } from 'next/server';
import { balanceEventEmitter, type BalanceEvent } from '@/lib/events';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  // Get user ID from session/auth - this would need to be implemented based on your auth system
  const userId = request.headers.get('x-user-id'); // Placeholder for actual auth
  
  if (!userId) {
    return new Response('Unauthorized', { status: 401 });
  }
  
  // Create a readable stream for Server-Sent Events
  const encoder = new TextEncoder();
  
  const stream = new ReadableStream({
    start(controller) {
      // Send initial connection message
      const initMessage = `data: ${JSON.stringify({ 
        type: 'CONNECTION_ESTABLISHED', 
        timestamp: new Date().toISOString() 
      })}\n\n`;
      controller.enqueue(encoder.encode(initMessage));
      
      // Subscribe to balance events for this user
      const unsubscribe = balanceEventEmitter.subscribe(userId, (event: BalanceEvent) => {
        const message = `data: ${JSON.stringify(event)}\n\n`;
        try {
          controller.enqueue(encoder.encode(message));
        } catch (error) {
          console.error('Failed to send SSE message:', error);
          // Connection likely closed, unsubscribe
          unsubscribe();
        }
      });
      
      // Send keepalive pings every 30 seconds
      const keepAliveInterval = setInterval(() => {
        try {
          const keepAlive = `: keepalive ${Date.now()}\n\n`;
          controller.enqueue(encoder.encode(keepAlive));
        } catch {
          clearInterval(keepAliveInterval);
          unsubscribe();
        }
      }, 30000);
      
      // Clean up when connection closes
      request.signal.addEventListener('abort', () => {
        clearInterval(keepAliveInterval);
        unsubscribe();
        try {
          controller.close();
        } catch {
          // Connection already closed
        }
      });
    },
  });
  
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Cache-Control',
    },
  });
}