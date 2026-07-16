// src/components/StatusBar.tsx
import React from 'react';
import './StatusBar.css';

interface StatusBarProps {
  connectionState: string;
  sessionId: string | null;
}

const StatusBar: React.FC<StatusBarProps> = ({
  connectionState,
  sessionId,
}) => {
  return (
    <div className={`status-bar ${connectionState}`}>
      <span>Status: {connectionState}</span>
      {sessionId && <span>Session ID: {sessionId.substring(0,8)}...</span>}
    </div>
  );
};

export default StatusBar;
