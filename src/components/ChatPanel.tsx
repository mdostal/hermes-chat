// src/components/ChatPanel.tsx
import React from 'react';
import { useHermesChat } from '../hooks/useHermesChat';
import MessageList from './MessageList';
import InputBar from './InputBar';
import StatusBar from './StatusBar';
import './ChatPanel.css';

interface ChatPanelProps {
    config: {
        gatewayUrl: string;
        token: string;
    }
}

const ChatPanel: React.FC<ChatPanelProps> = ({config}) => {
  const { messages, connectionState, sessionId, isStreaming, sendMessage } =
    useHermesChat(config);

  return (
    <div className="chat-panel">
      <StatusBar connectionState={connectionState} sessionId={sessionId} />
      <MessageList messages={messages} />
      <InputBar onSendMessage={sendMessage} isStreaming={isStreaming} />
    </div>
  );
};

export default ChatPanel;
