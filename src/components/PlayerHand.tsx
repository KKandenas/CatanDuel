import React from 'react';
import { Card, GameState, ResourceCost, ResourceType } from '../game/types';
import { canAfford } from '../game/gameLogic';
import { Sparkles, Play, Award, Eye } from 'lucide-react';

interface PlayerHandProps {
  state: GameState;
  onSelectHandCard: (card: Card) => void;
  selectedHandCardId: string | null;
}

export const PlayerHand: React.FC<PlayerHandProps> = ({
  state,
  onSelectHandCard,
  selectedHandCardId,
}) => {
  const activePlayer = state.players[state.activePlayerId];
  const hand = activePlayer.hand;

  const renderCostBadges = (cost?: ResourceCost) => {
    if (!cost) return <span className="text-emerald-400 font-bold text-[10px]">Free</span>;
    return (
      <div className="flex flex-wrap gap-1 text-[9px] font-bold">
        {Object.entries(cost).map(([res, num]) => (
          <span
            key={res}
            className="bg-amber-950/80 text-amber-200 px-1 rounded border border-amber-700/80"
          >
            {num} {res.slice(0, 3)}
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className="bg-amber-950/90 p-3 rounded-2xl border border-amber-800/80 shadow-xl select-none">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-bold text-sm text-amber-200 flex items-center space-x-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{activePlayer.name}'s Hand ({hand.length}/{activePlayer.handLimit})</span>
        </h3>
        <span className="text-xs text-amber-400/80 font-mono">
          Tap card to select & play
        </span>
      </div>

      {hand.length === 0 ? (
        <div className="py-6 text-center text-amber-500/70 text-xs italic">
          Your hand is empty. Draw cards at the end of turn!
        </div>
      ) : (
        <div className="flex items-center gap-3 overflow-x-auto pb-2">
          {hand.map((card, idx) => {
            const affordable = canAfford(activePlayer, card.cost);
            const isSelected = selectedHandCardId === card.id;

            return (
              <div
                key={`${card.id}_${idx}`}
                onClick={() => onSelectHandCard(card)}
                className={`w-36 h-48 rounded-xl p-2 border-2 flex flex-col justify-between cursor-pointer transition-all shrink-0 ${
                  isSelected
                    ? 'ring-4 ring-amber-400 scale-105 border-amber-300 bg-amber-900/90'
                    : card.type === 'action'
                    ? 'bg-amber-950 text-yellow-200 border-yellow-600/80 hover:border-yellow-400'
                    : 'bg-slate-900 text-slate-100 border-slate-700 hover:border-amber-500'
                }`}
              >
                {/* Header */}
                <div className="flex justify-between items-start">
                  <span className="font-bold text-xs leading-tight truncate max-w-[90px]" title={card.name}>
                    {card.name}
                  </span>
                  {card.vp ? (
                    <span className="bg-yellow-500 text-amber-950 text-[10px] font-black px-1 rounded-full">
                      {card.vp} VP
                    </span>
                  ) : null}
                </div>

                {/* Body / Description */}
                <div className="my-1 text-[10px] leading-tight text-slate-300/90 line-clamp-4">
                  {card.description}
                </div>

                {/* Footer Cost & Action Indicator */}
                <div className="space-y-1">
                  {renderCostBadges(card.cost)}
                  <div className="flex justify-between items-center text-[9px] font-bold">
                    <span className={affordable ? 'text-emerald-400' : 'text-rose-400'}>
                      {affordable ? 'Affordable' : 'Need Res'}
                    </span>
                    <span className="text-amber-400 uppercase text-[9px] font-bold">
                      {card.type.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
