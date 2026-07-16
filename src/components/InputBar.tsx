// src/components/InputBar.tsx
import React, { useState } from 'react';
import './InputBar.css';

interface InputBarProps {
  onSendMessage: (text: string) => void;
  isStreaming: boolean;
}

const InputBar: React.FC<InputBarProps> = ({
  onSendMessage,
  isStreaming,
}) => {
  const [text, setText] = useState('');

  const handleSend = () => {
    if (text.trim()) {
      onSendMessage(text);
      setText('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="input-bar">
      {/* Stage 2 seam: MicButton will go here for DOS-233 */}
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyPress={handleKeyPress}
        placeholder="Type a message..."
        disabled={isStreaming}
      />
      <button onClick={handleSend} disabled={isStreaming}>
        Send
      </button>
    </div>
  );
};

export default InputBar;
