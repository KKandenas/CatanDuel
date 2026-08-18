export type ResourceType = 'lumber' | 'grain' | 'brick' | 'ore' | 'wool' | 'gold';

export type RegionType = 'forest' | 'fields' | 'hills' | 'mountains' | 'pasture' | 'gold_field';

export type CardType =
  | 'region'
  | 'road'
  | 'settlement'
  | 'city'
  | 'building'
  | 'unit_hero'
  | 'unit_ship'
  | 'action'
  | 'event';

export type ResourceCost = Partial<Record<ResourceType, number>>;

export interface Card {
  id: string;
  name: string;
  type: CardType;
  set: 'basic' | 'theme_gold' | 'theme_turmoil' | 'theme_progress';
  cost?: ResourceCost;
  vp?: number;
  strengthPoints?: number;
  commercePoints?: number;
  skillPoints?: number;
  progressPoints?: number;
  description: string;
  isUnique1x?: boolean;
  shipResourceType?: ResourceType; // For trade ships
  regionType?: RegionType; // For region cards
  diceNumber?: number; // For starting/drawn regions
  image?: string;
}

export interface GridPos {
  row: number; // 0 is settlement/road row, -1 / -2 / 1 / 2 are expansion / region rows
  col: number; // horizontal grid index (e.g., -2, -1, 0, 1, 2, 3...)
}

export interface PlacedCard {
  card: Card;
  pos: GridPos;
  resourceCount?: number; // 0, 1, 2, or 3 for region cards
}

export interface PlayerState {
  id: 'p1' | 'p2';
  name: string;
  color: 'red' | 'blue';
  hand: Card[];
  principality: PlacedCard[];
  victoryPoints: number;
  strengthPoints: number;
  commercePoints: number;
  skillPoints: number;
  progressPoints: number;
  handLimit: number; // Base 3 + progressPoints
}

export type EventDieResult = 'brigand' | 'trade' | 'celebration' | 'harvest' | 'event_card';

export type TurnPhase = 'roll' | 'action' | 'replenish' | 'exchange' | 'game_over';

export interface GameLogEntry {
  id: string;
  timestamp: string;
  text: string;
  type?: 'roll' | 'build' | 'action' | 'trade' | 'event' | 'turn';
}

export interface GameState {
  id: string;
  activePlayerId: 'p1' | 'p2';
  phase: TurnPhase;
  turnCount: number;
  productionDie: number | null;
  eventDie: EventDieResult | null;
  players: {
    p1: PlayerState;
    p2: PlayerState;
  };
  centerPiles: {
    roads: number;
    settlements: number;
    cities: number;
    regions: Card[];
  };
  drawStacks: Card[][]; // 4 draw stacks in Basic Set
  eventDeck: Card[]; // Includes Yule card logic
  discardPile: Card[];
  heroTokenOwner: 'p1' | 'p2' | null;
  tradeTokenOwner: 'p1' | 'p2' | null;
  winner: 'p1' | 'p2' | null;
  currentEventMessage: string | null;
  log: GameLogEntry[];
}
