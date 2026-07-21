// src/ws/HermesWSClient.ts

interface HermesChatConfig {
  gatewayUrl: string;
  token: string;
}

type ServerMessage =
  | { type: 'ready'; session_id: string }
  | { type: 'token'; delta: string; msg_id: string }
  | { type: 'done'; msg_id: string }
  | {
      type: 'error';
      code:
        | 'auth_failed'
        | 'session_not_found'
        | 'rate_limited'
        | 'bad_request'
        | 'internal';
      msg_id: string;
    };

type ClientMessage = {
  type: 'user_msg';
  session_id: string | null;
  text: string;
  msg_id: string;
  // Stage 2 seam: audio_ref: null + mime: null stubs for DOS-233
  audio_ref?: null;
  mime?: null;
};

class HermesWSClient {
  private ws: WebSocket | null = null;
  private config: HermesChatConfig;
  private sessionId: string | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectInterval = 1000; // start with 1s
  private intentionalClose = false;

  public onReady: ((sessionId: string) => void) | null = null;
  public onToken: ((delta: string, msgId: string) => void) | null = null;
  public onDone: ((msgId: string) => void) | null = null;
  public onError: ((code: ServerMessage['code'], msgId: string) => void) | null =
    null;
  public onStateChange: ((state: string) => void) | null = null;

  constructor(config: HermesChatConfig) {
    this.config = config;
  }

  public connect() {
    this.intentionalClose = false;
    this.onStateChange?.('connecting');
    const url = new URL(this.config.gatewayUrl);
    url.searchParams.append('token', this.config.token);
    if (this.sessionId) {
        url.searchParams.append('session_id', this.sessionId);
    }


    this.ws = new WebSocket(url.toString());

    this.ws.onopen = () => {
      this.onStateChange?.('connected');
      this.reconnectAttempts = 0;
    };

    this.ws.onmessage = (event) => {
      const message: ServerMessage = JSON.parse(event.data);
      switch (message.type) {
        case 'ready':
          this.sessionId = message.session_id;
          this.onReady?.(this.sessionId);
          break;
        case 'token':
          this.onToken?.(message.delta, message.msg_id);
          break;
        case 'done':
          this.onDone?.(message.msg_id);
          break;
        case 'error':
          this.onError?.(message.code, message.msg_id);
          if (message.code === 'auth_failed') {
            this.close();
          }
          break;
      }
    };

    this.ws.onclose = (event) => {
        if (this.intentionalClose) {
            return;
        }
        if (event.code === 4401) { // auth_failed
            this.onStateChange?.('error');
            this.onError?.('auth_failed', '');
            return;
        }
        this.onStateChange?.('reconnecting');
        this.handleReconnect();
    };

    this.ws.onerror = () => {
        this.onStateChange?.('error');
    };
  }

  public sendMessage(text: string, msgId: string) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      const message: ClientMessage = {
        type: 'user_msg',
        session_id: this.sessionId,
        text,
        msg_id: msgId,
        audio_ref: null, // for DOS-233
        mime: null,      // for DOS-233
      };
      this.ws.send(JSON.stringify(message));
    }
  }

  public close() {
    this.intentionalClose = true;
    this.ws?.close();
    this.ws = null;
    this.onStateChange?.('disconnected');
  }

  private handleReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectInterval * Math.pow(2, this.reconnectAttempts - 1) + (Math.random() - 0.5) * 1000;
      setTimeout(() => this.connect(), Math.min(delay, 30000));
    } else {
      this.onStateChange?.('error');
    }
  }
}

export default HermesWSClient;
