import React, { useState, useEffect, useRef } from 'react';
import { GameState, GridPos, Card, ResourceType } from './game/types';
import {
  createInitialGameState,
  rollDice,
  buildCenterCard,
  playCardFromHand,
  tradeResources,
  endTurn,
  exchangeCardFromHand,
} from './game/gameLogic';

import {
  GitHubConfig,
  getStoredGitHubConfig,
  loadStateFromGitHub,
  saveStateToGitHub,
  DEFAULT_GITHUB_CONFIG,
} from './services/githubSync';

import { PeerNetwork } from './services/peerSync';

import { Header } from './components/Header';
import { PrincipalityGrid } from './components/PrincipalityGrid';
import { CenterPiles } from './components/CenterPiles';
import { PlayerHand } from './components/PlayerHand';
import { ActionPanel } from './components/ActionPanel';
import { GitHubConfigModal } from './components/GitHubConfigModal';
import { PeerRoomModal } from './components/PeerRoomModal';
import { RulesModal } from './components/RulesModal';
import { GameLog } from './components/GameLog';

export const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(() => createInitialGameState());
  const [selectedBuildCardType, setSelectedBuildCardType] = useState<'road' | 'settlement' | 'city' | null>(null);
  const [selectedHandCard, setSelectedHandCard] = useState<Card | null>(null);
  const [selectedGridPos, setSelectedGridPos] = useState<GridPos | null>(null);

  const [githubConfig, setGithubConfig] = useState<GitHubConfig>(() => getStoredGitHubConfig() || DEFAULT_GITHUB_CONFIG);
  const [isGitHubModalOpen, setIsGitHubModalOpen] = useState(false);
  const [isPeerModalOpen, setIsPeerModalOpen] = useState(false);
  const [isRulesModalOpen, setIsRulesModalOpen] = useState(false);

  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatusText, setSyncStatusText] = useState('Local Mode');
  const [peerStatusText, setPeerStatusText] = useState('');

  const peerNetworkRef = useRef<PeerNetwork | null>(null);

  const updateAndBroadcastState = (newState: GameState) => {
    setGameState(newState);

    if (peerNetworkRef.current) {
      peerNetworkRef.current.sendState(newState);
    }

    if (githubConfig.token && (githubConfig.gistId || (githubConfig.owner && githubConfig.repo))) {
      setIsSyncing(true);
      saveStateToGitHub(githubConfig, newState)
        .then(res => {
          if (res.success) setSyncStatusText('GitHub Synced');
          else setSyncStatusText('Sync Error');
        })
        .finally(() => setIsSyncing(false));
    }
  };

  useEffect(() => {
    if (!githubConfig.token) return;

    const interval = setInterval(async () => {
      const res = await loadStateFromGitHub(githubConfig);
      if (res.state && res.state.turnCount > gameState.turnCount) {
        setGameState(res.state);
        setSyncStatusText(`Updated to Turn ${res.state.turnCount}`);
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [githubConfig, gameState.turnCount]);

  const handleRollDice = () => {
    const newState = rollDice(gameState);
    updateAndBroadcastState(newState);
  };

  const handleBuildCenterCard = (cardType: 'road' | 'settlement' | 'city') => {
    setSelectedBuildCardType(prev => (prev === cardType ? null : cardType));
    setSelectedHandCard(null);
  };

  const handleSelectBuildSite = (pos: GridPos) => {
    setSelectedGridPos(pos);

    if (selectedBuildCardType) {
      const newState = buildCenterCard(gameState, selectedBuildCardType, pos);
      updateAndBroadcastState(newState);
      setSelectedBuildCardType(null);
      setSelectedGridPos(null);
      return;
    }

    if (selectedHandCard) {
      const newState = playCardFromHand(gameState, selectedHandCard.id, pos);
      updateAndBroadcastState(newState);
      setSelectedHandCard(null);
      setSelectedGridPos(null);
    }
  };

  const handleSelectHandCard = (card: Card) => {
    if (card.type === 'action') {
      const newState = playCardFromHand(gameState, card.id);
      updateAndBroadcastState(newState);
      setSelectedHandCard(null);
    } else {
      setSelectedHandCard(prev => (prev?.id === card.id ? null : card));
      setSelectedBuildCardType(null);
    }
  };

  const handleUpdateResourceCount = (pos: GridPos, delta: number) => {
    const activePlayer = gameState.players[gameState.activePlayerId];
    const newPrincipality = activePlayer.principality.map(item => {
      if (item.pos.row === pos.row && item.pos.col === pos.col && item.card.type === 'region') {
        const current = item.resourceCount || 0;
        return {
          ...item,
          resourceCount: Math.max(0, Math.min(3, current + delta)),
        };
      }
      return item;
    });

    const newState: GameState = {
      ...gameState,
      players: {
        ...gameState.players,
        [gameState.activePlayerId]: {
          ...activePlayer,
          principality: newPrincipality,
        },
      },
    };
    updateAndBroadcastState(newState);
  };

  const handleTradeResources = (offer: ResourceType, receive: ResourceType) => {
    const newState = tradeResources(gameState, offer, receive);
    updateAndBroadcastState(newState);
  };

  const handleEndTurn = () => {
    const newState = endTurn(gameState);
    updateAndBroadcastState(newState);
    setSelectedBuildCardType(null);
    setSelectedHandCard(null);
    setSelectedGridPos(null);
  };

  const handleSelectDrawStack = (stackIdx: number) => {
    if (selectedHandCard) {
      const newState = exchangeCardFromHand(gameState, selectedHandCard.id, stackIdx, false);
      updateAndBroadcastState(newState);
      setSelectedHandCard(null);
    }
  };

  const handleManualSyncGitHub = async () => {
    setIsSyncing(true);
    setSyncStatusText('Syncing...');
    const res = await loadStateFromGitHub(githubConfig);
    if (res.state) {
      setGameState(res.state);
      setSyncStatusText('Loaded from GitHub');
    } else {
      setSyncStatusText(res.error || 'Failed to sync');
    }
    setIsSyncing(false);
  };

  const handleHostPeerRoom = async (): Promise<string> => {
    if (!peerNetworkRef.current) peerNetworkRef.current = new PeerNetwork();
    return peerNetworkRef.current.initHost(
      incomingState => setGameState(incomingState),
      status => setPeerStatusText(status)
    );
  };

  const handleJoinPeerRoom = async (code: string): Promise<void> => {
    if (!peerNetworkRef.current) peerNetworkRef.current = new PeerNetwork();
    return peerNetworkRef.current.joinRoom(
      code,
      incomingState => setGameState(incomingState),
      status => setPeerStatusText(status)
    );
  };

  const handleNewGame = () => {
    if (window.confirm('Start a new game of Catan Duel?')) {
      const newState = createInitialGameState();
      updateAndBroadcastState(newState);
    }
  };

  const p1 = gameState.players.p1;
  const p2 = gameState.players.p2;
  const opponent = gameState.activePlayerId === 'p1' ? p2 : p1;
  const activePlayer = gameState.players[gameState.activePlayerId];

  return (
    <div className="min-h-screen bg-amber-950 text-slate-100 flex flex-col font-sans select-none pb-6">
      <Header
        state={gameState}
        onOpenGitHubModal={() => setIsGitHubModalOpen(true)}
        onOpenPeerModal={() => setIsPeerModalOpen(true)}
        onOpenRulesModal={() => setIsRulesModalOpen(true)}
        onNewGame={handleNewGame}
        onSyncGitHub={handleManualSyncGitHub}
        isSyncing={isSyncing}
        syncStatusText={syncStatusText}
      />

      <main className="grow p-3 space-y-4 max-w-7xl mx-auto w-full">
        {gameState.winner && (
          <div className="bg-amber-500 text-amber-950 p-4 rounded-2xl text-center font-black text-xl shadow-2xl border-4 border-amber-300 animate-bounce">
            🎉 GAME OVER! {gameState.players[gameState.winner].name} WINS WITH {gameState.players[gameState.winner].victoryPoints} VICTORY POINTS!
          </div>
        )}

        {gameState.currentEventMessage && (
          <div className="bg-purple-900/90 text-purple-200 border border-purple-600 p-3 rounded-xl text-center font-bold text-xs shadow-lg">
            🔔 {gameState.currentEventMessage}
          </div>
        )}

        <section className="opacity-90">
          <PrincipalityGrid
            player={opponent}
            isCurrentPlayerActive={false}
          />
        </section>

        <section>
          <CenterPiles
            state={gameState}
            onBuildCenterCard={handleBuildCenterCard}
            onSelectDrawStack={handleSelectDrawStack}
            selectedBuildCardType={selectedBuildCardType}
          />
        </section>

        <section className="space-y-3">
          <ActionPanel
            state={gameState}
            onRollDice={handleRollDice}
            onTradeResources={handleTradeResources}
            onEndTurn={handleEndTurn}
          />

          <PlayerHand
            state={gameState}
            onSelectHandCard={handleSelectHandCard}
            selectedHandCardId={selectedHandCard?.id || null}
          />

          <PrincipalityGrid
            player={activePlayer}
            isCurrentPlayerActive={true}
            onSelectBuildSite={handleSelectBuildSite}
            onUpdateResourceCount={handleUpdateResourceCount}
            selectedPos={selectedGridPos}
          />
        </section>

        <GameLog logs={gameState.log} />
      </main>

      <GitHubConfigModal
        initialConfig={githubConfig}
        isOpen={isGitHubModalOpen}
        onClose={() => setIsGitHubModalOpen(false)}
        onSaveConfig={cfg => setGithubConfig(cfg)}
      />

      <PeerRoomModal
        isOpen={isPeerModalOpen}
        onClose={() => setIsPeerModalOpen(false)}
        onHostRoom={handleHostPeerRoom}
        onJoinRoom={handleJoinPeerRoom}
        statusText={peerStatusText}
      />

      <RulesModal
        isOpen={isRulesModalOpen}
        onClose={() => setIsRulesModalOpen(false)}
      />
    </div>
  );
};
