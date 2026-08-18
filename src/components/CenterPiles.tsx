import React from 'react';
import { GameState } from '../game/types';
import { CENTER_CARDS } from '../game/cardsData';
import { Layers, Plus, Sparkles } from 'lucide-react';

interface CenterPilesProps {
  state: GameState;
  onBuildCenterCard: (cardType: 'road' | 'settlement' | 'city') => void;
  onSelectDrawStack: (stackIdx: number) => void;
  selectedBuildCardType: 'road' | 'settlement' | 'city' | null;
}

export const CenterPiles: React.FC<CenterPilesProps> = ({
  state,
  onBuildCenterCard,
  onSelectDrawStack,
  selectedBuildCardType,
}) => {
  const { centerPiles, drawStacks, eventDeck, phase, activePlayerId } = state;
  const isActionPhase = phase === 'action';

  return (
    <div className="bg-amber-950/80 p-3 rounded-2xl border border-amber-800/80 shadow-xl select-none">
      <div className="flex items-center space-x-2 mb-3">
        <Layers className="w-5 h-5 text-amber-400" />
        <h3 className="font-bold text-sm text-amber-200 uppercase tracking-wide">
          Center Card Stacks & Draw Piles
        </h3>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        {/* Road Stack */}
        <div
          onClick={() => isActionPhase && onBuildCenterCard('road')}
          className={`w-24 h-32 rounded-xl p-2 border-2 flex flex-col justify-between cursor-pointer transition-all ${
            selectedBuildCardType === 'road'
              ? 'bg-amber-600 border-amber-300 ring-4 ring-amber-400 scale-105'
              : 'bg-amber-900/90 border-amber-700 hover:border-amber-500'
          }`}
        >
          <div className="text-xs font-bold text-amber-200">Road</div>
          <div className="text-[10px] text-amber-300/80 leading-tight">
            Cost: 1 Lumber, 1 Brick
          </div>
          <div className="text-right font-black text-amber-400 text-sm">
            x{centerPiles.roads}
          </div>
        </div>

        {/* Settlement Stack */}
        <div
          onClick={() => isActionPhase && onBuildCenterCard('settlement')}
          className={`w-24 h-32 rounded-xl p-2 border-2 flex flex-col justify-between cursor-pointer transition-all ${
            selectedBuildCardType === 'settlement'
              ? 'bg-yellow-600 border-yellow-300 ring-4 ring-yellow-400 scale-105'
              : 'bg-yellow-950/90 border-yellow-700 hover:border-yellow-500'
          }`}
        >
          <div className="text-xs font-bold text-yellow-200">Settlement</div>
          <div className="text-[10px] text-yellow-300/80 leading-tight">
            1 VP. Cost: 1 Lumber, 1 Brick, 1 Grain, 1 Wool
          </div>
          <div className="text-right font-black text-yellow-400 text-sm">
            x{centerPiles.settlements}
          </div>
        </div>

        {/* City Stack */}
        <div
          onClick={() => isActionPhase && onBuildCenterCard('city')}
          className={`w-24 h-32 rounded-xl p-2 border-2 flex flex-col justify-between cursor-pointer transition-all ${
            selectedBuildCardType === 'city'
              ? 'bg-amber-500 border-amber-200 ring-4 ring-amber-300 scale-105'
              : 'bg-amber-900/90 border-amber-600 hover:border-amber-400'
          }`}
        >
          <div className="text-xs font-bold text-amber-100">City</div>
          <div className="text-[10px] text-amber-200/80 leading-tight">
            2 VP. Cost: 3 Ore, 2 Grain
          </div>
          <div className="text-right font-black text-amber-300 text-sm">
            x{centerPiles.cities}
          </div>
        </div>

        {/* Region Stack */}
        <div className="w-24 h-32 bg-emerald-950/90 border-2 border-emerald-800 rounded-xl p-2 flex flex-col justify-between">
          <div className="text-xs font-bold text-emerald-300">Regions</div>
          <div className="text-[10px] text-emerald-400/80">Drawn on new Settlements</div>
          <div className="text-right font-black text-emerald-400 text-sm">
            x{centerPiles.regions.length}
          </div>
        </div>

        {/* 4 Draw Stacks */}
        {drawStacks.map((stack, idx) => (
          <div
            key={`draw_stack_${idx}`}
            onClick={() => onSelectDrawStack(idx)}
            className="w-24 h-32 bg-slate-900 border-2 border-slate-700 hover:border-amber-500 rounded-xl p-2 flex flex-col justify-between cursor-pointer transition"
          >
            <div className="text-xs font-bold text-slate-300">Draw Stack {idx + 1}</div>
            <div className="text-[10px] text-slate-400">Basic Cards</div>
            <div className="text-right font-black text-slate-300 text-sm">
              x{stack.length}
            </div>
          </div>
        ))}

        {/* Event Deck */}
        <div className="w-24 h-32 bg-purple-950/90 border-2 border-purple-800 rounded-xl p-2 flex flex-col justify-between">
          <div className="text-xs font-bold text-purple-300 flex items-center space-x-1">
            <Sparkles className="w-3 h-3 text-purple-400" />
            <span>Event Deck</span>
          </div>
          <div className="text-[10px] text-purple-400/80">Includes Yule Card</div>
          <div className="text-right font-black text-purple-300 text-sm">
            x{eventDeck.length}
          </div>
        </div>
      </div>
    </div>
  );
};
