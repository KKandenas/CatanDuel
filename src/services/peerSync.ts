import Peer, { DataConnection } from 'peerjs';
import { GameState } from '../game/types';

export interface PeerMessage {
  type: 'STATE_UPDATE' | 'PLAYER_JOIN' | 'CHAT';
  state?: GameState;
  sender?: string;
  text?: string;
}

export class PeerNetwork {
  private peer: Peer | null = null;
  private conn: DataConnection | null = null;
  private onStateReceived?: (state: GameState) => void;
  private onStatusChange?: (status: string) => void;

  public roomCode: string = '';
  public isHost: boolean = false;

  public initHost(
    onStateReceived: (state: GameState) => void,
    onStatusChange: (status: string) => void
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      this.onStateReceived = onStateReceived;
      this.onStatusChange = onStatusChange;
      this.isHost = true;

      const randomCode = Math.floor(1000 + Math.random() * 9000).toString();
      const peerId = `catan-duel-room-${randomCode}`;
      this.roomCode = randomCode;

      this.peer = new Peer(peerId);

      this.peer.on('open', () => {
        this.onStatusChange?.(`Room created! Code: ${this.roomCode}`);
        resolve(this.roomCode);
      });

      this.peer.on('connection', connection => {
        this.conn = connection;
        this.setupConnection();
        this.onStatusChange?.('Opponent iPad connected!');
      });

      this.peer.on('error', err => {
        this.onStatusChange?.(`Peer error: ${err.message}`);
        reject(err);
      });
    });
  }

  public joinRoom(
    roomCode: string,
    onStateReceived: (state: GameState) => void,
    onStatusChange: (status: string) => void
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      this.onStateReceived = onStateReceived;
      this.onStatusChange = onStatusChange;
      this.isHost = false;
      this.roomCode = roomCode;

      const peerId = `catan-duel-room-${roomCode}`;
      this.peer = new Peer();

      this.peer.on('open', () => {
        this.conn = this.peer!.connect(peerId);
        this.setupConnection();

        this.conn.on('open', () => {
          this.onStatusChange?.('Connected to Host iPad!');
          this.send({ type: 'PLAYER_JOIN', sender: 'Guest' });
          resolve();
        });
      });

      this.peer.on('error', err => {
        this.onStatusChange?.(`Failed to join room: ${err.message}`);
        reject(err);
      });
    });
  }

  private setupConnection(): void {
    if (!this.conn) return;

    this.conn.on('data', data => {
      const msg = data as PeerMessage;
      if (msg.type === 'STATE_UPDATE' && msg.state) {
        this.onStateReceived?.(msg.state);
      }
    });

    this.conn.on('close', () => {
      this.onStatusChange?.('Connection closed.');
    });
  }

  public sendState(state: GameState): void {
    this.send({
      type: 'STATE_UPDATE',
      state,
    });
  }

  private send(msg: PeerMessage): void {
    if (this.conn && this.conn.open) {
      this.conn.send(msg);
    }
  }

  public disconnect(): void {
    if (this.conn) this.conn.close();
    if (this.peer) this.peer.destroy();
  }
}
