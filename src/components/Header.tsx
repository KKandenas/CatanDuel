import React from 'react';
import { GameState } from '../game/types';
import { Shield, Award, RefreshCw, Wifi, BookOpen, RotateCcw, FolderGit2 } from 'lucide-react';

interface HeaderProps {
  state: GameState;
  onOpenGitHubModal: () => void;
  onOpenPeerModal: () => void;
  onOpenRulesModal: () => void;
  onNewGame: () => void;
  onSyncGitHub: () => void;
  isSyncing: boolean;
  syncStatusText: string;
}

export const Header: React.FC<HeaderProps> = ({
  state,
  onOpenGitHubModal,
  onOpenPeerModal,
  onOpenRulesModal,
  onNewGame,
  onSyncGitHub,
  isSyncing,
  syncStatusText,
}) => {
  const p1 = state.players.p1;
  const p2 = state.players.p2;
  const activePlayer = state.players[state.activePlayerId];

  return (
    <header className="bg-amber-950/90 border-b border-amber-800/60 px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-amber-100 shadow-lg select-none">
      {/* Brand & Turn Indicator */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-2 bg-amber-900/80 px-3 py-1.5 rounded-lg border border-amber-700">
          <Shield className="w-6 h-6 text-amber-400" />
          <span className="font-bold text-lg tracking-wide text-amber-200">Catan Duel</span>
        </div>

        <div className={`px-3 py-1.5 rounded-lg font-medium text-sm flex items-center space-x-2 ${
          state.activePlayerId === 'p1'
            ? 'bg-red-900/80 text-red-200 border border-red-700'
            : 'bg-blue-900/80 text-blue-200 border border-blue-700'
        }`}>
          <span className="w-2.5 h-2.5 rounded-full bg-current animate-pulse"></span>
          <span>Turn: <strong className="font-semibold">{activePlayer.name}</strong> ({state.phase.toUpperCase()})</span>
        </div>
      </div>

      {/* Players Scoreboard & Tokens */}
      <div className="flex items-center space-x-4 bg-amber-900/40 px-4 py-1.5 rounded-xl border border-amber-800/80">
        {/* Player 1 Score */}
        <div className={`flex items-center space-x-2 ${state.activePlayerId === 'p1' ? 'ring-2 ring-red-500 rounded-lg px-2 py-0.5' : ''}`}>
          <span className="font-medium text-red-400">{p1.name}:</span>
          <span className="text-xl font-black text-amber-300">{p1.victoryPoints} VP</span>
          {state.heroTokenOwner === 'p1' && (
            <span className="bg-red-800 text-yellow-300 px-1.5 py-0.5 text-xs font-bold rounded flex items-center space-x-1" title="Hero Token (+1 VP)">
              <Award className="w-3.5 h-3.5" />
              <span>Hero</span>
            </span>
          )}
          {state.tradeTokenOwner === 'p1' && (
            <span className="bg-amber-800 text-amber-200 px-1.5 py-0.5 text-xs font-bold rounded flex items-center space-x-1" title="Trade Token (+1 VP)">
              <Award className="w-3.5 h-3.5" />
              <span>Trade</span>
            </span>
          )}
        </div>

        <span className="text-amber-600 font-bold">VS</span>

        {/* Player 2 Score */}
        <div className={`flex items-center space-x-2 ${state.activePlayerId === 'p2' ? 'ring-2 ring-blue-500 rounded-lg px-2 py-0.5' : ''}`}>
          <span className="font-medium text-blue-400">{p2.name}:</span>
          <span className="text-xl font-black text-amber-300">{p2.victoryPoints} VP</span>
          {state.heroTokenOwner === 'p2' && (
            <span className="bg-blue-800 text-yellow-300 px-1.5 py-0.5 text-xs font-bold rounded flex items-center space-x-1" title="Hero Token (+1 VP)">
              <Award className="w-3.5 h-3.5" />
              <span>Hero</span>
            </span>
          )}
          {state.tradeTokenOwner === 'p2' && (
            <span className="bg-amber-800 text-amber-200 px-1.5 py-0.5 text-xs font-bold rounded flex items-center space-x-1" title="Trade Token (+1 VP)">
              <Award className="w-3.5 h-3.5" />
              <span>Trade</span>
            </span>
          )}
        </div>
      </div>

      {/* Action Controls & Multi-Device Config */}
      <div className="flex items-center space-x-2">
        <button
          onClick={onSyncGitHub}
          disabled={isSyncing}
          className="bg-amber-800/80 hover:bg-amber-700 text-amber-200 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-amber-600/60 flex items-center space-x-1 transition active:scale-95"
          title="Manual GitHub Sync"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">{syncStatusText || 'Sync GitHub'}</span>
        </button>

        <button
          onClick={onOpenGitHubModal}
          className="bg-slate-800 hover:bg-slate-700 text-amber-200 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-600 flex items-center space-x-1 transition active:scale-95"
        >
          <FolderGit2 className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden sm:inline">GitHub Setup</span>
        </button>

        <button
          onClick={onOpenPeerModal}
          className="bg-indigo-900/80 hover:bg-indigo-800 text-indigo-200 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-indigo-700 flex items-center space-x-1 transition active:scale-95"
        >
          <Wifi className="w-3.5 h-3.5 text-indigo-400" />
          <span className="hidden sm:inline">P2P Room</span>
        </button>

        <button
          onClick={onOpenRulesModal}
          className="bg-emerald-900/80 hover:bg-emerald-800 text-emerald-200 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-emerald-700 flex items-center space-x-1 transition active:scale-95"
        >
          <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
          <span className="hidden sm:inline">Rules</span>
        </button>

        <button
          onClick={onNewGame}
          className="bg-rose-900/80 hover:bg-rose-800 text-rose-200 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-rose-700 flex items-center space-x-1 transition active:scale-95"
          title="Restart Game"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
};
