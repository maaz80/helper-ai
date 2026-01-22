import { useState, useEffect, useRef, useCallback } from 'react';

export type Message = {
     role: 'user' | 'ai';
     content: string;
     displayedContent?: string; 
     timestamp: string;
};
const getFormattedTime = () => {
     return new Date().toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true
     });
};
export const useChat = () => {
     const [messages, setMessages] = useState<Message[]>([]);
     const [input, setInput] = useState('');
     const [isLoading, setIsLoading] = useState(false);
     const [isTyping, setIsTyping] = useState(false);   
     const [isConnected, setIsConnected] = useState(false);
     const socketRef = useRef<WebSocket | null>(null);

     useEffect(() => {
          const connect = () => {
               // If Socket is already connect don't connect again
               if (socketRef.current?.readyState === WebSocket.OPEN) return;

               const socket = new WebSocket('ws://localhost:8080');
               socketRef.current = socket;

               socket.onopen = () => {
                    setIsConnected(true);
                    console.log("Connected to Server ✅");
               };

               socket.onclose = () => {
                    setIsConnected(false);
                    console.log("Disconnected. ❌");
               };

               socket.onerror = (error) => {
                    console.error("WebSocket Error:", error);
               };

               socket.onmessage = (event) => {
                    try {
                         const data = JSON.parse(event.data);
                         if (data.type === 'start') {
                              setIsLoading(true);
                              setMessages((prev) => [
                                   ...prev,
                                   { role: 'ai', content: '', displayedContent: '', timestamp: getFormattedTime() }
                              ]);
                         }
                         else if (data.type === 'chunk') {
                              setMessages((prev) => {
                                   const newMessages = [...prev];
                                   const lastIndex = newMessages.length - 1;
                                   const lastMsg = { ...newMessages[lastIndex] };
                                   if (lastMsg.role === 'ai') {
                                        lastMsg.content += data.content;
                                        newMessages[lastIndex] = lastMsg;
                                   }
                                   return newMessages;
                              });
                         }
                         else if (data.type === 'done') {
                              setIsLoading(false);
                         }
                    } catch (e) {
                         console.error("Parse Error:", e);
                    }
               };
          };

          // ✅ VISIBILITY CHANGE LOGIC
          const handleVisibilityChange = () => {
               if (document.visibilityState === 'visible' && socketRef.current?.readyState !== WebSocket.OPEN) {
                    console.log("Tab focused, reconnecting...");
                    connect();
               }
          };

          document.addEventListener('visibilitychange', handleVisibilityChange);

          // Initial Connection
          connect();

          // Cleanup
          return () => {
               document.removeEventListener('visibilitychange', handleVisibilityChange);
               socketRef.current?.close();
          };
     }, []);

     //  TYPEWRITER EFFECT
     useEffect(() => {
          const lastMsg = messages[messages.length - 1];

          if (lastMsg?.role === 'ai' && lastMsg.content.length > (lastMsg.displayedContent?.length || 0)) {
               setIsTyping(true); 
               const fullContent = lastMsg.content;
               const currentDisplayed = lastMsg.displayedContent || '';

               // Find Next Chunk
               const remainingContent = fullContent.slice(currentDisplayed.length);
               const nextSpaceIndex = remainingContent.indexOf(' ', 1); // Find next space

               const nextChunk = nextSpaceIndex === -1
                    ? remainingContent // If it's last word
                    : remainingContent.slice(0, nextSpaceIndex + 1);

               const timeout = setTimeout(() => {
                    setMessages((prev) => {
                         const newMessages = [...prev];
                         const lastIndex = newMessages.length - 1;
                         const msg = { ...newMessages[lastIndex] };

                         if (msg.role === 'ai') {
                              msg.displayedContent = (msg.displayedContent || '') + nextChunk;
                              newMessages[lastIndex] = msg;
                         }
                         return newMessages;
                    });
               }, 30); 

               return () => clearTimeout(timeout);
          }
          else{
               setIsTyping(false);
          }
     }, [messages]);

     const sendMessage = useCallback(() => {
          if (!input.trim() || !socketRef.current || isLoading) return;
          const userMsg: Message = { role: 'user', content: input, timestamp: getFormattedTime() };
          setMessages((prev) => [...prev, userMsg]);
          socketRef.current.send(input);
          setInput('');
     }, [input, isLoading]);

     return { messages, input, setInput, sendMessage, isLoading, isTyping, isConnected };
};