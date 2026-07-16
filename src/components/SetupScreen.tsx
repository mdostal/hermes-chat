// src/components/SetupScreen.tsx
import React, { useState } from 'react';
import './SetupScreen.css';

interface SetupScreenProps {
  onSetup: (config: { gatewayUrl: string; token: string }) => void;
}

const SetupScreen: React.FC<SetupScreenProps> = ({ onSetup }) => {
  const [gatewayUrl, setGatewayUrl] = useState(import.meta.env.VITE_GATEWAY_WS_URL || '');
  const [token, setToken] = useState(import.meta.env.VITE_HERMES_TOKEN || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (gatewayUrl && token) {
      onSetup({ gatewayUrl, token });
    }
  };

  return (
    <div className="setup-screen">
      <form onSubmit={handleSubmit}>
        <h2>Hermes Chat Setup</h2>
        <p>Enter the WebSocket Gateway URL and your token to connect.</p>
        <div className="form-group">
          <label htmlFor="gatewayUrl">Gateway URL</label>
          <input
            id="gatewayUrl"
            type="text"
            value={gatewayUrl}
            onChange={(e) => setGatewayUrl(e.target.value)}
            placeholder="ws://localhost:8080/chat"
          />
        </div>
        <div className="form-group">
          <label htmlFor="token">Token</label>
          <input
            id="token"
            type="password"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Enter your token"
          />
        </div>
        <button type="submit">Connect</button>
      </form>
    </div>
  );
};

export default SetupScreen;
