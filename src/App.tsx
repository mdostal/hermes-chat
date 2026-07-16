// src/App.tsx
import { useState } from 'react';
import ChatPanel from './components/ChatPanel';
import SetupScreen from './components/SetupScreen';
import './App.css';

interface HermesChatConfig {
    gatewayUrl: string;
    token: string;
}

// Injected by Multica in production
declare global {
    interface Window {
        __HERMES_CHAT_CONFIG__?: HermesChatConfig;
    }
}


const App = () => {
    const [config, setConfig] = useState<HermesChatConfig | null>(window.__HERMES_CHAT_CONFIG__ || null);

    if (!config) {
        return <SetupScreen onSetup={setConfig} />;
    }

    return (
        <div className="App">
            <ChatPanel config={config}/>
        </div>
    );
};

export default App;
