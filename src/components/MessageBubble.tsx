// src/components/MessageBubble.tsx
import React from 'react';
import './MessageBubble.css';

interface MessageBubbleProps {
  message: {
    text: string;
    sender: 'user' | 'assistant';
    isStreaming?: boolean;
    error?: boolean;
  };
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const bubbleClass = `message-bubble ${message.sender}`;
  const errorClass = message.error ? 'error' : '';
  const streamingClass = message.isStreaming ? 'streaming' : '';

  return (
    <div className={`${bubbleClass} ${errorClass} ${streamingClass}`}>
      <div className="text">{message.text}</div>
      {message.isStreaming && <div className="cursor"></div>}
    </div>
  );
};

export default MessageBubble;
