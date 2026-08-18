import React, { useState } from 'react';
import { GameState, ResourceType } from '../game/types';
import { getAvailableResources } from '../game/gameLogic';
import { Dices, ArrowLeftRight, CheckCircle2, RotateCw } from 'lucide-react';

interface ActionPanelProps {
  state: GameState;
  onRollDice: () => void;
  onTradeResources: (offer: ResourceType, receive: ResourceType) => void;
  onEndTurn: () => void;
}

const RESOURCES: ResourceType[] = ['lumber', 'grain', 'brick', 'ore', 'wool', 'gold'];

export const ActionPanel: React.FC<ActionPanelProps> = ({
  state,
  onRollDice,
  onTradeResources,
  onEndTurn,
}) => {
  const [offerRes, setOfferRes] = useState<ResourceType>('lumber');
  const [receiveRes, setReceiveRes] = useState<ResourceType>('grain');
  const [isTradeModalOpen, setIsTradeModalOpen] = useState(false);

  const activePlayer = state.players[state.activePlayerId];
  const availableRes = getAvailableResources(activePlayer);

  // Check if player has matching Trade Ship
  const hasTradeShip = activePlayer.principality.some(
    p => p.card.type === 'unit_ship' && p.card.shipResourceType === offerRes
  );
  const tradeRate = hasTradeShip ? 2 : 3;

  return (
    <div className="bg-amber-950/90 p-3 rounded-2xl border border-amber-800/80 shadow-xl flex flex-wrap items-center justify-between gap-3 select-none">
      {/* Dice Roller Section */}
      <div className="flex items-center space-x-3">
        {state.phase === 'roll' ? (
          <button
            onClick={onRollDice}
            className="bg-amber-600 hover:bg-amber-500 text-amber-950 font-black px-4 py-2.5 rounded-xl shadow-lg flex items-center space-x-2 text-sm uppercase tracking-wide border-2 border-amber-400 active:scale-95 transition"
          >
            <Dices className="w-5 h-5" />
            <span>Roll Production & Event Dice</span>
          </button>
        ) : (
          <div className="flex items-center space-x-3 bg-amber-900/80 px-3 py-1.5 rounded-xl border border-amber-700">
            <div className="flex items-center space-x-1">
              <span className="text-xs text-amber-300 font-bold">Prod Die:</span>
              <span className="w-7 h-7 bg-amber-100 text-amber-950 rounded-lg flex items-center justify-center font-black text-base shadow">
                {state.productionDie || '-'}
              </span>
            </div>

            <div className="flex items-center space-x-1">
              <span className="text-xs text-amber-300 font-bold">Event Die:</span>
              <span className="px-2 py-0.5 bg-amber-950 text-amber-200 border border-amber-600 rounded text-xs font-bold uppercase">
                {state.eventDie || '-'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Available Resources Toolbar */}
      <div className="flex items-center space-x-2 bg-amber-900/40 px-3 py-1.5 rounded-xl border border-amber-800 text-xs font-bold">
        {RESOURCES.map(res => (
          <div key={res} className="flex items-center space-x-1 px-1.5 py-0.5 bg-amber-950/80 rounded border border-amber-700/60">
            <span className="capitalize text-amber-300/80 text-[10px]">{res.slice(0, 3)}:</span>
            <span className="text-amber-100 font-mono text-sm">{availableRes[res] || 0}</span>
          </div>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center space-x-2">
        <button
          onClick={() => setIsTradeModalOpen(true)}
          disabled={state.phase !== 'action'}
          className="bg-amber-800 hover:bg-amber-700 disabled:opacity-40 text-amber-100 font-bold px-3 py-2 rounded-xl border border-amber-600 text-xs flex items-center space-x-1.5 active:scale-95 transition"
        >
          <ArrowLeftRight className="w-4 h-4 text-amber-400" />
          <span>Trade Resources</span>
        </button>

        <button
          onClick={onEndTurn}
          disabled={state.phase !== 'action'}
          className="bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 text-emerald-100 font-black px-4 py-2 rounded-xl border border-emerald-500 text-xs flex items-center space-x-1.5 shadow-md active:scale-95 transition"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-300" />
          <span>End Turn</span>
        </button>
      </div>

      {/* Resource Trade Modal */}
      {isTradeModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-amber-950 border-2 border-amber-700 p-5 rounded-2xl max-w-md w-full shadow-2xl text-amber-100">
            <h3 className="font-bold text-lg mb-3 flex items-center space-x-2 border-b border-amber-800 pb-2">
              <ArrowLeftRight className="w-5 h-5 text-amber-400" />
              <span>Resource Bank Trade</span>
            </h3>

            <p className="text-xs text-amber-300/80 mb-4">
              Rate: <strong className="text-amber-200">{tradeRate}:1</strong> ({hasTradeShip ? 'Trade Ship Active!' : 'Standard Bank Rate'})
            </p>

            <div className="space-y-4 mb-5">
              <div>
                <label className="block text-xs font-bold mb-1 text-amber-300">Offer ({tradeRate} resources):</label>
                <select
                  value={offerRes}
                  onChange={e => setOfferRes(e.target.value as ResourceType)}
                  className="w-full bg-amber-900 border border-amber-700 rounded-lg p-2 text-sm text-amber-100 font-bold"
                >
                  {RESOURCES.map(r => (
                    <option key={r} value={r}>
                      {r.toUpperCase()} (Available: {availableRes[r]})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1 text-amber-300">Receive (1 resource):</label>
                <select
                  value={receiveRes}
                  onChange={e => setReceiveRes(e.target.value as ResourceType)}
                  className="w-full bg-amber-900 border border-amber-700 rounded-lg p-2 text-sm text-amber-100 font-bold"
                >
                  {RESOURCES.filter(r => r !== offerRes).map(r => (
                    <option key={r} value={r}>
                      {r.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setIsTradeModalOpen(false)}
                className="px-4 py-2 bg-amber-900 hover:bg-amber-800 rounded-lg text-xs font-bold text-amber-300"
              >
                Cancel
              </button>

              <button
                onClick={() => {
                  onTradeResources(offerRes, receiveRes);
                  setIsTradeModalOpen(false);
                }}
                disabled={availableRes[offerRes] < tradeRate}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-500 disabled:opacity-40 rounded-lg text-xs font-bold text-amber-950 uppercase"
              >
                Execute Trade ({tradeRate}:1)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
