import React, { useState } from 'react';
import { Wifi, Plus, Users, X } from 'lucide-react';

interface PeerRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onHostRoom: () => Promise<string>;
  onJoinRoom: (code: string) => Promise<void>;
  statusText: string;
}

export const PeerRoomModal: React.FC<PeerRoomModalProps> = ({
  isOpen,
  onClose,
  onHostRoom,
  onJoinRoom,
  statusText,
}) => {
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [createdRoomCode, setCreatedRoomCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleHost = async () => {
    setLoading(true);
    try {
      const code = await onHostRoom();
      setCreatedRoomCode(code);
    } catch {
      // Error handled by statusText
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!roomCodeInput.trim()) return;
    setLoading(true);
    try {
      await onJoinRoom(roomCodeInput.trim());
      onClose();
    } catch {
      // Error handled by statusText
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 select-none">
      <div className="bg-amber-950 border-2 border-amber-700 p-6 rounded-2xl max-w-md w-full shadow-2xl text-amber-100">
        <div className="flex justify-between items-center mb-4 border-b border-amber-800 pb-3">
          <h3 className="font-bold text-lg flex items-center space-x-2 text-indigo-300">
            <Wifi className="w-5 h-5 text-indigo-400" />
            <span>P2P Direct Room Sync</span>
          </h3>
          <button onClick={onClose} className="text-amber-400 hover:text-amber-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-amber-300/80 mb-5 leading-relaxed">
          Connect two iPads directly over Wi-Fi / WebRTC using a simple 4-digit room code.
        </p>

        {statusText && (
          <div className="mb-4 bg-indigo-900/60 border border-indigo-700 text-indigo-200 p-2.5 rounded-xl text-xs font-mono text-center">
            {statusText}
          </div>
        )}

        {/* Host Room Option */}
        <div className="bg-amber-900/40 p-4 rounded-xl border border-amber-800/80 mb-4">
          <h4 className="font-bold text-sm text-amber-200 mb-2 flex items-center space-x-1.5">
            <Plus className="w-4 h-4 text-emerald-400" />
            <span>Host New Room</span>
          </h4>
          {createdRoomCode ? (
            <div className="text-center my-2">
              <span className="text-xs text-amber-300 block mb-1">Share this Code with Opponent iPad:</span>
              <span className="text-3xl font-black text-amber-200 font-mono tracking-widest bg-amber-950 px-4 py-2 rounded-xl border-2 border-amber-500 inline-block">
                {createdRoomCode}
              </span>
            </div>
          ) : (
            <button
              onClick={handleHost}
              disabled={loading}
              className="w-full bg-emerald-700 hover:bg-emerald-600 font-bold text-xs py-2.5 rounded-xl text-emerald-100 uppercase tracking-wide transition shadow"
            >
              {loading ? 'Creating Room...' : 'Create Room & Get Code'}
            </button>
          )}
        </div>

        {/* Join Room Option */}
        <div className="bg-amber-900/40 p-4 rounded-xl border border-amber-800/80 mb-4">
          <h4 className="font-bold text-sm text-amber-200 mb-2 flex items-center space-x-1.5">
            <Users className="w-4 h-4 text-indigo-400" />
            <span>Join Existing Room</span>
          </h4>
          <div className="flex space-x-2">
            <input
              type="text"
              maxLength={4}
              value={roomCodeInput}
              onChange={e => setRoomCodeInput(e.target.value.toUpperCase())}
              placeholder="e.g. 1234"
              className="w-full bg-amber-950 border border-amber-700 rounded-xl px-3 py-2 text-center text-lg font-black font-mono tracking-widest text-amber-100 uppercase outline-none focus:ring-2 focus:ring-indigo-400"
            />
            <button
              onClick={handleJoin}
              disabled={loading || roomCodeInput.length < 4}
              className="bg-indigo-700 hover:bg-indigo-600 disabled:opacity-40 font-bold text-xs px-4 rounded-xl text-indigo-100 uppercase tracking-wide transition shrink-0"
            >
              Join
            </button>
          </div>
        </div>

        <div className="flex justify-end border-t border-amber-800 pt-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-amber-900 hover:bg-amber-800 rounded-xl text-xs font-bold text-amber-300"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
