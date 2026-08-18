import { describe, it, expect } from 'vitest';
import {
  createInitialGameState,
  rollDice,
  canAfford,
  payCost,
  addResource,
  buildCenterCard,
  updatePointsAndTokens,
  tradeResources,
  endTurn,
  getTotalResources,
  getAvailableResources,
} from '../gameLogic';
import { CENTER_CARDS } from '../cardsData';

describe('Catan Duel - Core Game Logic', () => {
  it('initializes game state correctly according to Rivals for Catan rules', () => {
    const state = createInitialGameState();

    expect(state.phase).toBe('roll');
    expect(state.activePlayerId).toBe('p1');
    expect(state.players.p1.victoryPoints).toBe(2);
    expect(state.players.p2.victoryPoints).toBe(2);

    // Each player has 2 settlements and 1 road connected
    expect(state.players.p1.principality.length).toBe(9); // 2 settlements + 1 road + 6 regions
    expect(state.players.p1.hand.length).toBe(3);
    expect(state.players.p2.hand.length).toBe(3);

    // Check center piles
    expect(state.centerPiles.roads).toBe(7);
    expect(state.centerPiles.settlements).toBe(7);
    expect(state.centerPiles.cities).toBe(7);

    // Check draw stacks
    expect(state.drawStacks.length).toBe(4);
  });

  it('calculates available resources and respects 0-3 limit', () => {
    let state = createInitialGameState();
    let p1 = state.players.p1;

    const available = getAvailableResources(p1);
    expect(available.lumber).toBe(1);
    expect(available.grain).toBe(1);
    expect(available.brick).toBe(1);
    expect(available.ore).toBe(1);
    expect(available.wool).toBe(1);
    expect(available.gold).toBe(0);

    // Add 3 gold
    p1 = addResource(p1, 'gold', 3);
    expect(getAvailableResources(p1).gold).toBe(3);

    // Add 2 more gold -> Should cap at 3
    p1 = addResource(p1, 'gold', 2);
    expect(getAvailableResources(p1).gold).toBe(3);
  });

  it('handles canAfford and payCost correctly', () => {
    const state = createInitialGameState();
    const p1 = state.players.p1;

    expect(canAfford(p1, { lumber: 1, brick: 1 })).toBe(true);
    expect(canAfford(p1, { ore: 3, grain: 2 })).toBe(false);

    const paidP1 = payCost(p1, { lumber: 1, brick: 1 });
    const paidAvailable = getAvailableResources(paidP1);
    expect(paidAvailable.lumber).toBe(0);
    expect(paidAvailable.brick).toBe(0);
    expect(paidAvailable.grain).toBe(1);
  });

  it('executes dice rolling phase', () => {
    let state = createInitialGameState();
    expect(state.phase).toBe('roll');

    state = rollDice(state);
    expect(state.phase).toBe('action');
    expect(state.productionDie).toBeGreaterThanOrEqual(1);
    expect(state.productionDie).toBeLessThanOrEqual(6);
    expect(state.eventDie).toBeDefined();
  });

  it('builds center cards and draws 2 regions upon building a Settlement', () => {
    let state = createInitialGameState();
    state.phase = 'action';

    // Add extra resources to p1
    state.players.p1 = addResource(state.players.p1, 'lumber', 2);
    state.players.p1 = addResource(state.players.p1, 'brick', 2);
    state.players.p1 = addResource(state.players.p1, 'grain', 1);
    state.players.p1 = addResource(state.players.p1, 'wool', 1);

    const initialP1Cards = state.players.p1.principality.length;
    const initialRegionsDeck = state.centerPiles.regions.length;

    // Build Settlement at (0, 3)
    state = buildCenterCard(state, 'settlement', { row: 0, col: 3 });

    // Settlement (+1) plus 2 newly drawn region cards (+2) = +3 cards total
    expect(state.players.p1.principality.length).toBe(initialP1Cards + 3);
    expect(state.centerPiles.regions.length).toBe(initialRegionsDeck - 2);
    expect(state.centerPiles.settlements).toBe(6);
  });

  it('awards Hero and Trade tokens and detects victory at 7 VPs', () => {
    let state = createInitialGameState();

    const heroCard = {
      id: 'test_hero',
      name: 'Test Hero',
      type: 'unit_hero' as const,
      set: 'basic' as const,
      strengthPoints: 3,
      description: 'Test Hero',
    };

    // Give P1 3 strength points (Candamir + Sigisbert)
    state.players.p1.principality.push({
      card: heroCard,
      pos: { row: -1, col: 0 },
    });

    state = updatePointsAndTokens(state);
    expect(state.heroTokenOwner).toBe('p1');
    expect(state.players.p1.victoryPoints).toBe(3); // 2 settlements + 1 hero token

    // Add 3 cities to P1 (3 * 2 VP = 6 VP + 1 Hero Token = 7 VP)
    state.players.p1.principality = [
      { card: heroCard, pos: { row: -1, col: 0 } },
      { card: CENTER_CARDS.city, pos: { row: 0, col: 0 } },
      { card: CENTER_CARDS.city, pos: { row: 0, col: 1 } },
      { card: CENTER_CARDS.city, pos: { row: 0, col: 2 } },
    ];

    state = updatePointsAndTokens(state);
    expect(state.players.p1.victoryPoints).toBe(7);
    expect(state.winner).toBe('p1');
    expect(state.phase).toBe('game_over');
  });
});
