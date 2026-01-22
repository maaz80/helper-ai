const { WebSocketServer } = require('ws');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config({ path: '.env.local' });

const wss = new WebSocketServer({ port: 8080 });
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Model Selection
const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

console.log("WebSocket Server is running on ws://localhost:8080");

wss.on('connection', (ws) => {
     console.log('Client connected ✅');

     ws.on('message', async (message) => {
          try {
               const userMessage = message.toString();
               ws.send(JSON.stringify({ type: 'start' }));

               //  API Call
               const result = await model.generateContentStream(userMessage);

               for await (const chunk of result.stream) {
                    const chunkText = chunk.text();
                    // Check if socket is still open before sending
                    if (ws.readyState === ws.OPEN) {
                         ws.send(JSON.stringify({ type: 'chunk', content: chunkText }));
                    }
               }

               ws.send(JSON.stringify({ type: 'done' }));

          } catch (error) {
               console.error('Error:', error);

               let errorMessage = 'Something went wrong with AI.';

               // Handled Quota/Rate Limit Errors
               if (error.status === 429) {
                    errorMessage = '⚠️ Quota exceeded or System busy. Please try again after 30 seconds.';
               }

               if (ws.readyState === ws.OPEN) {
                    ws.send(JSON.stringify({
                         type: 'chunk',
                         content: errorMessage
                    }));
                    ws.send(JSON.stringify({ type: 'done' }));
               }
          }
     });

     ws.on('close', () => {
          console.log('Client disconnected ❌');
     });
});