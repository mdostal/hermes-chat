// src/hooks/useHermesChat.ts
import { useState, useEffect, useRef, useCallback } from 'react';
import HermesWSClient from '../ws/HermesWSClient';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'assistant';
  isStreaming?: boolean;
  error?: boolean;
}

interface HermesChatConfig {
  gatewayUrl: string;
  token: string;
}

export const useHermesChat = (config: HermesChatConfig | null) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [connectionState, setConnectionState] = useState('disconnected');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const clientRef = useRef<HermesWSClient | null>(null);

  useEffect(() => {
    if (config) {
      const client = new HermesWSClient(config);
      clientRef.current = client;

      client.onStateChange = setConnectionState;

      client.onReady = (sid) => {
        setSessionId(sid);
      };

      client.onToken = (delta, msgId) => {
        setIsStreaming(true);
        setMessages((prev) => {
          const existingMsgIndex = prev.findIndex((m) => m.id === msgId);
          if (existingMsgIndex !== -1) {
            const newMessages = [...prev];
            newMessages[existingMsgIndex] = {
              ...newMessages[existingMsgIndex],
              text: newMessages[existingMsgIndex].text + delta,
              isStreaming: true,
            };
            return newMessages;
          } else {
            return [
              ...prev,
              {
                id: msgId,
                text: delta,
                sender: 'assistant',
                isStreaming: true,
              },
            ];
          }
        });
      };

      client.onDone = (msgId) => {
        setIsStreaming(false);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === msgId ? { ...m, isStreaming: false } : m
          )
        );
      };

      client.onError = (code, msgId) => {
        setIsStreaming(false);
        setMessages((prev) =>
          prev.map((m) => (m.id === msgId ? { ...m, error: true } : m))
        );
        console.error(`Error for msgId ${msgId}: ${code}`);
      };

      client.connect();

      return () => {
        client.close();
      };
    }
  }, [config]);

  const sendMessage = useCallback((text: string) => {
    const msgId = crypto.randomUUID();
    const newMessage: Message = { id: msgId, text, sender: 'user' };
    setMessages((prev) => [...prev, newMessage]);
    setIsStreaming(true);
    clientRef.current?.sendMessage(text, msgId);
  }, []);

  return { messages, connectionState, sessionId, isStreaming, sendMessage };
};
