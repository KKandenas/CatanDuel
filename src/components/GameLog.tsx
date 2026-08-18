import React from 'react';
import { GameLogEntry } from '../game/types';
import { ScrollText } from 'lucide-react';

interface GameLogProps {
  logs: GameLogEntry[];
}

export const GameLog: React.FC<GameLogProps> = ({ logs }) => {
  return (
    <div className="bg-amber-950/80 p-3 rounded-2xl border border-amber-800/80 shadow-xl select-none">
      <div className="flex items-center space-x-2 mb-2">
        <ScrollText className="w-4 h-4 text-amber-400" />
        <h3 className="font-bold text-xs uppercase tracking-wide text-amber-200">Game Activity Log</h3>
      </div>

      <div className="max-h-28 overflow-y-auto space-y-1 pr-1 font-mono text-[11px]">
        {logs.map(entry => (
          <div key={entry.id} className="text-amber-200/80 leading-snug flex items-start space-x-1.5">
            <span className="text-amber-500/80 text-[9px] shrink-0">[{entry.timestamp}]</span>
            <span className={
              entry.type === 'roll' ? 'text-yellow-300' :
              entry.type === 'build' ? 'text-emerald-300' :
              entry.type === 'trade' ? 'text-amber-300' :
              entry.type === 'event' ? 'text-purple-300' : 'text-slate-300'
            }>
              {entry.text}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
