import React from 'react';
import { BookOpen, X, Download } from 'lucide-react';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 select-none">
      <div className="bg-amber-950 border-2 border-amber-700 p-6 rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl text-amber-100">
        <div className="flex justify-between items-center mb-4 border-b border-amber-800 pb-3 shrink-0">
          <h3 className="font-bold text-lg flex items-center space-x-2 text-emerald-300">
            <BookOpen className="w-5 h-5 text-emerald-400" />
            <span>Rivals for Catan - Official Basic Rules</span>
          </h3>
          <button onClick={onClose} className="text-amber-400 hover:text-amber-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto space-y-4 text-xs leading-relaxed text-amber-200/90 pr-2 grow">
          <div className="bg-amber-900/40 p-4 rounded-xl border border-amber-800">
            <h4 className="font-bold text-sm text-amber-100 mb-1">Game Goal & Victory Conditions</h4>
            <p>
              The first player to reach <strong>7 Victory Points (VP)</strong> at the end of their turn wins the game!
            </p>
            <ul className="list-disc list-inside mt-2 space-y-1 font-mono text-[11px]">
              <li>Settlement: 1 VP</li>
              <li>City: 2 VP (replaces settlement VP)</li>
              <li>Hero Token (Axe): 1 VP (awarded for &gt;= 3 Strength Points &amp; strictly more than opponent)</li>
              <li>Trade Token (Scale): 1 VP (awarded for &gt;= 3 Commerce Points &amp; strictly more than opponent)</li>
            </ul>
          </div>

          <div className="bg-amber-900/40 p-4 rounded-xl border border-amber-800">
            <h4 className="font-bold text-sm text-amber-100 mb-1">Turn Sequence</h4>
            <ol className="list-decimal list-inside space-y-1">
              <li><strong>Roll Dice:</strong> Production Die (1-6) grants resources to matching region cards. Event Die determines random event (Brigand Attack, Trade, Celebration, Harvest, Event Card).</li>
              <li><strong>Action Phase:</strong> Play expansion cards from hand, build center cards (roads, settlements, cities), or trade resources (3:1 standard or 2:1 with Trade Ships).</li>
              <li><strong>Replenish Hand:</strong> Draw top cards from draw stacks up to your hand limit (3 + progress points).</li>
              <li><strong>Exchange Card:</strong> Swap 1 hand card with a draw stack.</li>
            </ol>
          </div>

          <div className="bg-amber-900/40 p-4 rounded-xl border border-amber-800">
            <h4 className="font-bold text-sm text-amber-100 mb-1">Official Rulebook PDF Assets</h4>
            <p className="mb-3">You can view or download the complete original PDFs attached:</p>
            <div className="flex space-x-3">
              <a
                href="/assets/rules/rivals_for_catan_rules_200309.pdf"
                target="_blank"
                rel="noreferrer"
                className="bg-emerald-800 hover:bg-emerald-700 text-emerald-100 px-3 py-2 rounded-lg font-bold flex items-center space-x-1.5 transition"
              >
                <Download className="w-4 h-4" />
                <span>Download Rulebook PDF</span>
              </a>

              <a
                href="/assets/rules/rfc-cards.pdf"
                target="_blank"
                rel="noreferrer"
                className="bg-amber-800 hover:bg-amber-700 text-amber-100 px-3 py-2 rounded-lg font-bold flex items-center space-x-1.5 transition"
              >
                <Download className="w-4 h-4" />
                <span>Download Cards Index PDF</span>
              </a>
            </div>
          </div>
        </div>

        <div className="flex justify-end border-t border-amber-800 pt-3 shrink-0 mt-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-amber-900 hover:bg-amber-800 rounded-xl text-xs font-bold text-amber-300"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
