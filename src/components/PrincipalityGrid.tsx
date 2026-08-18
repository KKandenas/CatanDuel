import React from 'react';
import { GridPos, PlacedCard, PlayerState, ResourceType } from '../game/types';
import { RotateCw, Plus, Minus, Shield, Zap } from 'lucide-react';

interface PrincipalityGridProps {
  player: PlayerState;
  isCurrentPlayerActive: boolean;
  onSelectBuildSite?: (pos: GridPos) => void;
  onUpdateResourceCount?: (pos: GridPos, delta: number) => void;
  selectedPos?: GridPos | null;
}

const RESOURCE_COLOR_MAP: Record<string, string> = {
  forest: 'bg-emerald-900/90 text-emerald-200 border-emerald-600',
  fields: 'bg-yellow-900/90 text-yellow-200 border-yellow-600',
  hills: 'bg-orange-900/90 text-orange-200 border-orange-600',
  mountains: 'bg-stone-800/90 text-stone-200 border-stone-500',
  pasture: 'bg-lime-900/90 text-lime-200 border-lime-600',
  gold_field: 'bg-amber-800/90 text-amber-200 border-amber-500',
};

const RESOURCE_NAME_MAP: Record<string, string> = {
  forest: 'Forest (Lumber)',
  fields: 'Fields (Grain)',
  hills: 'Hills (Brick)',
  mountains: 'Mountains (Ore)',
  pasture: 'Pasture (Wool)',
  gold_field: 'Gold Field (Gold)',
};

export const PrincipalityGrid: React.FC<PrincipalityGridProps> = ({
  player,
  isCurrentPlayerActive,
  onSelectBuildSite,
  onUpdateResourceCount,
  selectedPos,
}) => {
  // Determine bounds of grid cols (-2 to 8) and rows (-2 to 2)
  const cols = [-1, 0, 1, 2, 3, 4, 5];
  const rows = [-2, -1, 0, 1, 2];

  // Map of occupied cards by "row,col"
  const occupiedMap = new Map<string, PlacedCard>();
  player.principality.forEach(item => {
    occupiedMap.set(`${item.pos.row},${item.pos.col}`, item);
  });

  // Calculate rotation angle based on resourceCount (0, 1, 2, 3)
  // 0 -> 0°, 1 -> 90° CCW (270°), 2 -> 180°, 3 -> 270° CCW (90°)
  const getRotationStyle = (resCount: number = 0) => {
    const angleMap: Record<number, number> = {
      0: 0,
      1: -90,
      2: 180,
      3: 90,
    };
    return {
      transform: `rotate(${angleMap[resCount] || 0}deg)`,
      transition: 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
    };
  };

  return (
    <div className="bg-amber-950/60 p-3 rounded-2xl border border-amber-800/60 shadow-2xl overflow-x-auto select-none">
      <div className="flex items-center justify-between mb-2">
        <h3 className={`text-base font-bold flex items-center space-x-2 ${
          player.color === 'red' ? 'text-red-300' : 'text-blue-300'
        }`}>
          <Shield className="w-4 h-4" />
          <span>{player.name}'s Principality</span>
        </h3>
        <div className="text-xs text-amber-300/80 font-mono">
          Hand: {player.hand.length}/{player.handLimit} cards
        </div>
      </div>

      {/* Grid Container */}
      <div className="grid grid-flow-row gap-2 min-w-[700px]">
        {rows.map(r => (
          <div key={`row_${r}`} className="flex justify-center space-x-2">
            {cols.map(c => {
              const key = `${r},${c}`;
              const placed = occupiedMap.get(key);
              const isSelected = selectedPos && selectedPos.row === r && selectedPos.col === c;

              // Render Placed Card
              if (placed) {
                const { card, resourceCount = 0 } = placed;
                const isRegion = card.type === 'region';

                return (
                  <div
                    key={key}
                    className={`relative w-28 h-36 rounded-xl border-2 p-2 flex flex-col justify-between shadow-md transition-all ${
                      isRegion
                        ? RESOURCE_COLOR_MAP[card.regionType || ''] || 'bg-amber-900 border-amber-600'
                        : card.type === 'settlement' || card.type === 'city'
                        ? 'bg-amber-900/90 text-amber-100 border-yellow-500 ring-2 ring-yellow-500/40'
                        : card.type === 'road'
                        ? 'bg-amber-950 text-amber-300 border-amber-700'
                        : 'bg-slate-900 text-slate-100 border-slate-600'
                    } ${isSelected ? 'ring-4 ring-amber-400 scale-105' : ''}`}
                  >
                    {/* Card Header & Badges */}
                    <div className="flex justify-between items-start text-xs font-bold leading-tight">
                      <span className="truncate max-w-[70px]" title={card.name}>{card.name}</span>
                      {card.vp && (
                        <span className="bg-yellow-500 text-amber-950 text-[10px] px-1 rounded-full font-black">
                          {card.vp} VP
                        </span>
                      )}
                    </div>

                    {/* Region Card Rotatable Center Display */}
                    {isRegion ? (
                      <div className="my-auto flex flex-col items-center justify-center">
                        <div
                          style={getRotationStyle(resourceCount)}
                          className="w-14 h-14 rounded-full border-2 border-amber-300/60 bg-amber-950/80 flex flex-col items-center justify-center shadow-inner my-1 cursor-pointer hover:border-amber-200 transition"
                          onClick={() => isCurrentPlayerActive && onUpdateResourceCount?.(placed.pos, 1)}
                          title="Tap to rotate resource (0-3)"
                        >
                          <span className="text-[10px] text-amber-400 font-bold uppercase tracking-tighter">
                            # {card.diceNumber}
                          </span>
                          <span className="text-lg font-black text-amber-100 leading-none">
                            {resourceCount}
                          </span>
                          <span className="text-[9px] text-amber-300/70 uppercase">res</span>
                        </div>

                        {/* Interactive +/- Counter Buttons */}
                        {isCurrentPlayerActive && (
                          <div className="flex items-center space-x-1 mt-0.5">
                            <button
                              onClick={() => onUpdateResourceCount?.(placed.pos, -1)}
                              disabled={resourceCount <= 0}
                              className="w-5 h-5 bg-amber-900/90 hover:bg-amber-800 text-amber-200 disabled:opacity-30 rounded-full flex items-center justify-center border border-amber-600 text-xs font-bold"
                            >
                              -
                            </button>
                            <span className="text-[10px] font-mono text-amber-300 font-bold">
                              {resourceCount}/3
                            </span>
                            <button
                              onClick={() => onUpdateResourceCount?.(placed.pos, 1)}
                              disabled={resourceCount >= 3}
                              className="w-5 h-5 bg-amber-900/90 hover:bg-amber-800 text-amber-200 disabled:opacity-30 rounded-full flex items-center justify-center border border-amber-600 text-xs font-bold"
                            >
                              +
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="my-auto text-[10px] leading-tight text-amber-200/90 line-clamp-3">
                        {card.description}
                      </div>
                    )}

                    {/* Footer Stats (Strength / Commerce / Progress) */}
                    <div className="flex items-center justify-between text-[10px] font-bold">
                      {card.strengthPoints ? (
                        <span className="text-red-400">⚔ {card.strengthPoints}</span>
                      ) : null}
                      {card.commercePoints ? (
                        <span className="text-amber-400">⚖ {card.commercePoints}</span>
                      ) : null}
                      {card.progressPoints ? (
                        <span className="text-purple-400">📖 {card.progressPoints}</span>
                      ) : null}
                      {card.skillPoints ? (
                        <span className="text-emerald-400">🎶 {card.skillPoints}</span>
                      ) : null}
                    </div>
                  </div>
                );
              }

              // Empty Grid Site
              return (
                <div
                  key={key}
                  onClick={() => isCurrentPlayerActive && onSelectBuildSite?.({ row: r, col: c })}
                  className={`w-28 h-36 rounded-xl border-2 border-dashed flex flex-col items-center justify-center p-2 text-center transition cursor-pointer ${
                    isSelected
                      ? 'bg-amber-600/30 border-amber-400 ring-2 ring-amber-400'
                      : isCurrentPlayerActive
                      ? 'bg-amber-950/20 border-amber-800/40 hover:bg-amber-900/30 hover:border-amber-600'
                      : 'bg-amber-950/10 border-amber-900/20'
                  }`}
                >
                  <Plus className="w-5 h-5 text-amber-600/60 mb-1" />
                  <span className="text-[10px] text-amber-600/70 font-mono">
                    ({c}, {r})
                  </span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};
