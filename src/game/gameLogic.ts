import {
  Card,
  EventDieResult,
  GameState,
  GridPos,
  PlacedCard,
  PlayerState,
  ResourceCost,
  ResourceType,
} from './types';

import {
  BASIC_SET_DRAW_CARDS,
  CENTER_CARDS,
  EVENT_CARDS,
  REGION_DECK_POOL,
  STARTING_REGIONS_P1,
  STARTING_REGIONS_P2,
} from './cardsData';

export function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function posEquals(a: GridPos, b: GridPos): boolean {
  return a.row === b.row && a.col === b.col;
}

export function createInitialGameState(): GameState {
  // P1 Starting principality setup
  // Settlements at (0, 0) and (0, 2). Road at (0, 1).
  const p1Principality: PlacedCard[] = [
    { card: CENTER_CARDS.settlement, pos: { row: 0, col: 0 } },
    { card: CENTER_CARDS.road, pos: { row: 0, col: 1 } },
    { card: CENTER_CARDS.settlement, pos: { row: 0, col: 2 } },
    // Regions
    { card: STARTING_REGIONS_P1[0], pos: { row: -1, col: 1 }, resourceCount: 0 }, // Gold (0)
    { card: STARTING_REGIONS_P1[1], pos: { row: -1, col: 0 }, resourceCount: 1 }, // Forest (1)
    { card: STARTING_REGIONS_P1[2], pos: { row: -1, col: 2 }, resourceCount: 1 }, // Fields (1)
    { card: STARTING_REGIONS_P1[3], pos: { row: 1, col: 0 }, resourceCount: 1 }, // Hills (1)
    { card: STARTING_REGIONS_P1[4], pos: { row: 1, col: 1 }, resourceCount: 1 }, // Pasture (1)
    { card: STARTING_REGIONS_P1[5], pos: { row: 1, col: 2 }, resourceCount: 1 }, // Mountains (1)
  ];

  // P2 Starting principality setup
  const p2Principality: PlacedCard[] = [
    { card: CENTER_CARDS.settlement, pos: { row: 0, col: 0 } },
    { card: CENTER_CARDS.road, pos: { row: 0, col: 1 } },
    { card: CENTER_CARDS.settlement, pos: { row: 0, col: 2 } },
    // Regions
    { card: STARTING_REGIONS_P2[0], pos: { row: -1, col: 1 }, resourceCount: 0 },
    { card: STARTING_REGIONS_P2[1], pos: { row: -1, col: 0 }, resourceCount: 1 },
    { card: STARTING_REGIONS_P2[2], pos: { row: -1, col: 2 }, resourceCount: 1 },
    { card: STARTING_REGIONS_P2[3], pos: { row: 1, col: 0 }, resourceCount: 1 },
    { card: STARTING_REGIONS_P2[4], pos: { row: 1, col: 1 }, resourceCount: 1 },
    { card: STARTING_REGIONS_P2[5], pos: { row: 1, col: 2 }, resourceCount: 1 },
  ];

  // Draw Stacks preparation (36 cards split into 4 stacks of 9)
  const shuffledBasic = shuffle(BASIC_SET_DRAW_CARDS);
  const drawStacks: Card[][] = [
    shuffledBasic.slice(0, 9),
    shuffledBasic.slice(9, 18),
    shuffledBasic.slice(18, 27),
    shuffledBasic.slice(27, 36),
  ];

  // Draw starting hand: P1 takes top 3 from stack 0, P2 takes top 3 from stack 1
  const p1Hand = drawStacks[0].splice(0, 3);
  const p2Hand = drawStacks[1].splice(0, 3);

  // Region deck
  const regionDeck = shuffle(REGION_DECK_POOL);

  // Event deck with Yule card rule
  // Event deck setup: Yule card placed 3 cards from the bottom.
  const eventsWithoutYule = shuffle(EVENT_CARDS.filter(c => c.id !== 'ev_yule'));
  const yuleCard = EVENT_CARDS.find(c => c.id === 'ev_yule')!;
  const bottom3 = eventsWithoutYule.slice(0, 3);
  const topRest = eventsWithoutYule.slice(3);
  const eventDeck = [...topRest, yuleCard, ...bottom3];

  const initialLog = [
    {
      id: 'log_0',
      timestamp: new Date().toLocaleTimeString(),
      text: 'Game started! Player 1 and Player 2 have initialized their principalities.',
      type: 'event' as const,
    },
  ];

  const state: GameState = {
    id: 'game_' + Date.now(),
    activePlayerId: 'p1',
    phase: 'roll',
    turnCount: 1,
    productionDie: null,
    eventDie: null,
    players: {
      p1: {
        id: 'p1',
        name: 'Player 1 (Red)',
        color: 'red',
        hand: p1Hand,
        principality: p1Principality,
        victoryPoints: 2,
        strengthPoints: 0,
        commercePoints: 0,
        skillPoints: 0,
        progressPoints: 0,
        handLimit: 3,
      },
      p2: {
        id: 'p2',
        name: 'Player 2 (Blue)',
        color: 'blue',
        hand: p2Hand,
        principality: p2Principality,
        victoryPoints: 2,
        strengthPoints: 0,
        commercePoints: 0,
        skillPoints: 0,
        progressPoints: 0,
        handLimit: 3,
      },
    },
    centerPiles: {
      roads: 7,
      settlements: 7,
      cities: 7,
      regions: regionDeck,
    },
    drawStacks,
    eventDeck,
    discardPile: [],
    heroTokenOwner: null,
    tradeTokenOwner: null,
    winner: null,
    currentEventMessage: null,
    log: initialLog,
  };

  return updatePointsAndTokens(state);
}

// Total resources in player's principality
export function getTotalResources(player: PlayerState): number {
  return player.principality.reduce((sum, item) => {
    if (item.card.type === 'region') {
      return sum + (item.resourceCount || 0);
    }
    return sum;
  }, 0);
}

// Get resource count for a specific resource type
export function getAvailableResources(player: PlayerState): Record<ResourceType, number> {
  const res: Record<ResourceType, number> = {
    lumber: 0,
    grain: 0,
    brick: 0,
    ore: 0,
    wool: 0,
    gold: 0,
  };

  player.principality.forEach(item => {
    if (item.card.type === 'region' && item.card.regionType) {
      const typeMap: Record<string, ResourceType> = {
        forest: 'lumber',
        fields: 'grain',
        hills: 'brick',
        mountains: 'ore',
        pasture: 'wool',
        gold_field: 'gold',
      };
      const resourceType = typeMap[item.card.regionType];
      if (resourceType) {
        res[resourceType] += item.resourceCount || 0;
      }
    }
  });

  return res;
}

// Check if player can afford a resource cost
export function canAfford(player: PlayerState, cost?: ResourceCost): boolean {
  if (!cost) return true;
  const available = getAvailableResources(player);
  for (const [res, required] of Object.entries(cost)) {
    if ((available[res as ResourceType] || 0) < (required || 0)) {
      return false;
    }
  }
  return true;
}

// Deduct cost from player's regions
export function payCost(player: PlayerState, cost?: ResourceCost): PlayerState {
  if (!cost) return player;
  const newPrincipality = player.principality.map(item => ({ ...item }));

  for (const [res, required] of Object.entries(cost)) {
    let needed = required || 0;
    if (needed <= 0) continue;

    const targetRegionTypeMap: Record<ResourceType, string> = {
      lumber: 'forest',
      grain: 'fields',
      brick: 'hills',
      ore: 'mountains',
      wool: 'pasture',
      gold: 'gold_field',
    };
    const regionType = targetRegionTypeMap[res as ResourceType];

    for (const item of newPrincipality) {
      if (needed <= 0) break;
      if (item.card.type === 'region' && item.card.regionType === regionType && item.resourceCount) {
        const deduct = Math.min(item.resourceCount, needed);
        item.resourceCount -= deduct;
        needed -= deduct;
      }
    }
  }

  return {
    ...player,
    principality: newPrincipality,
  };
}

// Add resources to player's regions of a specific type (max 3 per region)
export function addResource(player: PlayerState, resourceType: ResourceType, amount: number): PlayerState {
  if (amount <= 0) return player;
  const newPrincipality = player.principality.map(item => ({ ...item }));

  const targetRegionTypeMap: Record<ResourceType, string> = {
    lumber: 'forest',
    grain: 'fields',
    brick: 'hills',
    ore: 'mountains',
    wool: 'pasture',
    gold: 'gold_field',
  };
  const targetRegionType = targetRegionTypeMap[resourceType];
  let remaining = amount;

  for (const item of newPrincipality) {
    if (remaining <= 0) break;
    if (item.card.type === 'region' && item.card.regionType === targetRegionType) {
      const current = item.resourceCount || 0;
      const space = 3 - current;
      if (space > 0) {
        const add = Math.min(space, remaining);
        item.resourceCount = current + add;
        remaining -= add;
      }
    }
  }

  return {
    ...player,
    principality: newPrincipality,
  };
}

// Update calculated points, hand limit, and advantage tokens (Hero / Trade tokens)
export function updatePointsAndTokens(state: GameState): GameState {
  let p1VP = 0;
  let p1Str = 0;
  let p1Com = 0;
  let p1Skill = 0;
  let p1Prog = 0;

  let p2VP = 0;
  let p2Str = 0;
  let p2Com = 0;
  let p2Skill = 0;
  let p2Prog = 0;

  state.players.p1.principality.forEach(item => {
    p1VP += item.card.vp || 0;
    p1Str += item.card.strengthPoints || 0;
    p1Com += item.card.commercePoints || 0;
    p1Skill += item.card.skillPoints || 0;
    p1Prog += item.card.progressPoints || 0;
  });

  state.players.p2.principality.forEach(item => {
    p2VP += item.card.vp || 0;
    p2Str += item.card.strengthPoints || 0;
    p2Com += item.card.commercePoints || 0;
    p2Skill += item.card.skillPoints || 0;
    p2Prog += item.card.progressPoints || 0;
  });

  // Hero token (Strength Advantage: >= 3 strength and strictly more than opponent)
  let heroTokenOwner = state.heroTokenOwner;
  if (p1Str >= 3 && p1Str > p2Str) {
    heroTokenOwner = 'p1';
  } else if (p2Str >= 3 && p2Str > p1Str) {
    heroTokenOwner = 'p2';
  } else if (p1Str < 3 && p2Str < 3) {
    heroTokenOwner = null;
  } else if (p1Str === p2Str) {
    // Keep owner if still >= 3, or clear if < 3
    if ((heroTokenOwner === 'p1' && p1Str < 3) || (heroTokenOwner === 'p2' && p2Str < 3)) {
      heroTokenOwner = null;
    }
  }

  // Trade token (Trade Advantage: >= 3 commerce and strictly more than opponent)
  let tradeTokenOwner = state.tradeTokenOwner;
  if (p1Com >= 3 && p1Com > p2Com) {
    tradeTokenOwner = 'p1';
  } else if (p2Com >= 3 && p2Com > p1Com) {
    tradeTokenOwner = 'p2';
  } else if (p1Com < 3 && p2Com < 3) {
    tradeTokenOwner = null;
  } else if (p1Com === p2Com) {
    if ((tradeTokenOwner === 'p1' && p1Com < 3) || (tradeTokenOwner === 'p2' && p2Com < 3)) {
      tradeTokenOwner = null;
    }
  }

  if (heroTokenOwner === 'p1') p1VP += 1;
  if (heroTokenOwner === 'p2') p2VP += 1;
  if (tradeTokenOwner === 'p1') p1VP += 1;
  if (tradeTokenOwner === 'p2') p2VP += 1;

  // Check victory condition (7 VP at end of active turn)
  let winner = state.winner;
  if (!winner) {
    if (p1VP >= 7 && p2VP < 7) winner = 'p1';
    else if (p2VP >= 7 && p1VP < 7) winner = 'p2';
    else if (p1VP >= 7 && p2VP >= 7) {
      winner = state.activePlayerId; // Active player wins ties on their turn
    }
  }

  return {
    ...state,
    heroTokenOwner,
    tradeTokenOwner,
    winner,
    phase: winner ? 'game_over' : state.phase,
    players: {
      p1: {
        ...state.players.p1,
        victoryPoints: p1VP,
        strengthPoints: p1Str,
        commercePoints: p1Com,
        skillPoints: p1Skill,
        progressPoints: p1Prog,
        handLimit: 3 + p1Prog,
      },
      p2: {
        ...state.players.p2,
        victoryPoints: p2VP,
        strengthPoints: p2Str,
        commercePoints: p2Com,
        skillPoints: p2Skill,
        progressPoints: p2Prog,
        handLimit: 3 + p2Prog,
      },
    },
  };
}

// Roll Production Die & Event Die
export function rollDice(state: GameState): GameState {
  if (state.phase !== 'roll') return state;

  const productionDie = Math.floor(Math.random() * 6) + 1;
  const eventDieOptions: EventDieResult[] = ['brigand', 'trade', 'celebration', 'harvest', 'event_card'];
  const eventDie = eventDieOptions[Math.floor(Math.random() * eventDieOptions.length)];

  let newState: GameState = {
    ...state,
    productionDie,
    eventDie,
    phase: 'action',
    log: [
      {
        id: 'log_' + Date.now(),
        timestamp: new Date().toLocaleTimeString(),
        text: `${state.players[state.activePlayerId].name} rolled Production Die: ${productionDie}, Event Die: ${eventDie.toUpperCase()}`,
        type: 'roll',
      },
      ...state.log,
    ],
  };

  // Rule:
  // If event die is Red (Brigand Attack), resolve Brigand Attack FIRST, then production die.
  // If event die is Black (Trade, Celebration, Harvest, Event Card), resolve Production Die FIRST, then event die.
  if (eventDie === 'brigand') {
    newState = resolveBrigandAttack(newState);
    newState = resolveProduction(newState, productionDie);
  } else {
    newState = resolveProduction(newState, productionDie);
    newState = resolveEventDie(newState, eventDie);
  }

  return updatePointsAndTokens(newState);
}

// Resolve Production Die roll
function resolveProduction(state: GameState, num: number): GameState {
  const updatePlayerProduction = (player: PlayerState): PlayerState => {
    const newPrincipality = player.principality.map(item => {
      if (item.card.type === 'region' && item.card.diceNumber === num) {
        let current = item.resourceCount || 0;
        // Check if adjacent to doubling building (Iron Foundry for mountains, Grain Mill for fields)
        let bonus = 1;
        const isAdjacentTo = (bIdPrefix: string) => {
          return player.principality.some(p => {
            if (p.card.id.startsWith(bIdPrefix)) {
              const colDiff = Math.abs(p.pos.col - item.pos.col);
              const rowDiff = Math.abs(p.pos.row - item.pos.row);
              return colDiff <= 1 && rowDiff <= 1;
            }
            return false;
          });
        };

        if (item.card.regionType === 'mountains' && isAdjacentTo('b_iron_foundry')) {
          bonus = 2;
        } else if (item.card.regionType === 'fields' && isAdjacentTo('b_grain_mill')) {
          bonus = 2;
        }

        return {
          ...item,
          resourceCount: Math.min(3, current + bonus),
        };
      }
      return item;
    });

    return { ...player, principality: newPrincipality };
  };

  return {
    ...state,
    players: {
      p1: updatePlayerProduction(state.players.p1),
      p2: updatePlayerProduction(state.players.p2),
    },
  };
}

// Brigand Attack Event resolution
function resolveBrigandAttack(state: GameState): GameState {
  const processPlayer = (player: PlayerState): { newPlayer: PlayerState; msg: string } => {
    const totalRes = getTotalResources(player);
    if (totalRes <= 7) {
      return { newPlayer: player, msg: `${player.name} has <= 7 resources and is safe.` };
    }

    let goldLost = 0;
    let woolLost = 0;

    const newPrincipality = player.principality.map(item => {
      // Check storehouse protection on adjacent regions
      const isProtectedByStorehouse = player.principality.some(p => {
        if (p.card.id.startsWith('b_storehouse')) {
          return Math.abs(p.pos.col - item.pos.col) <= 1 && Math.abs(p.pos.row - item.pos.row) <= 1;
        }
        return false;
      });

      if (isProtectedByStorehouse) return item;

      if (item.card.type === 'region') {
        if (item.card.regionType === 'gold_field') {
          goldLost += item.resourceCount || 0;
          return { ...item, resourceCount: 0 };
        }
        if (item.card.regionType === 'pasture') {
          woolLost += item.resourceCount || 0;
          return { ...item, resourceCount: 0 };
        }
      }
      return item;
    });

    return {
      newPlayer: { ...player, principality: newPrincipality },
      msg: `${player.name} had > 7 resources! Lost ${goldLost} gold and ${woolLost} wool to Brigands.`,
    };
  };

  const p1Res = processPlayer(state.players.p1);
  const p2Res = processPlayer(state.players.p2);

  return {
    ...state,
    players: {
      p1: p1Res.newPlayer,
      p2: p2Res.newPlayer,
    },
    currentEventMessage: `BRIGAND ATTACK! ${p1Res.msg} ${p2Res.msg}`,
    log: [
      {
        id: 'log_' + Date.now(),
        timestamp: new Date().toLocaleTimeString(),
        text: `BRIGAND ATTACK: ${p1Res.msg} ${p2Res.msg}`,
        type: 'event',
      },
      ...state.log,
    ],
  };
}

// Resolve non-brigand event die results
function resolveEventDie(state: GameState, die: EventDieResult): GameState {
  if (die === 'harvest') {
    // Plentiful Harvest: Each player gets 1 resource of choice (automatically gives 1 gold or auto-resource)
    // Check Toll Bridge bonus (+2 gold)
    let p1 = addResource(state.players.p1, 'gold', 1);
    let p2 = addResource(state.players.p2, 'gold', 1);

    if (p1.principality.some(item => item.card.id.startsWith('b_toll_bridge'))) {
      p1 = addResource(p1, 'gold', 2);
    }
    if (p2.principality.some(item => item.card.id.startsWith('b_toll_bridge'))) {
      p2 = addResource(p2, 'gold', 2);
    }

    return {
      ...state,
      players: { p1, p2 },
      currentEventMessage: 'Plentiful Harvest! Each player receives +1 Gold.',
      log: [
        {
          id: 'log_' + Date.now(),
          timestamp: new Date().toLocaleTimeString(),
          text: 'Plentiful Harvest: Each player received resource/gold.',
          type: 'event',
        },
        ...state.log,
      ],
    };
  }

  if (die === 'trade') {
    // Trade: Player with trade advantage steals 1 resource from opponent
    if (state.tradeTokenOwner) {
      const ownerId = state.tradeTokenOwner;
      const victimId = ownerId === 'p1' ? 'p2' : 'p1';
      let owner = state.players[ownerId];
      let victim = state.players[victimId];

      // Steal 1 gold or available resource
      const victimAvailable = getAvailableResources(victim);
      let stolenRes: ResourceType | null = null;
      for (const res of ['gold', 'lumber', 'grain', 'brick', 'ore', 'wool'] as ResourceType[]) {
        if (victimAvailable[res] > 0) {
          stolenRes = res;
          break;
        }
      }

      if (stolenRes) {
        victim = payCost(victim, { [stolenRes]: 1 });
        owner = addResource(owner, stolenRes, 1);
      }

      return {
        ...state,
        players: {
          ...state.players,
          [ownerId]: owner,
          [victimId]: victim,
        },
        currentEventMessage: `Trade Event! ${owner.name} (Trade Advantage) stole 1 ${stolenRes || 'resource'} from ${victim.name}.`,
        log: [
          {
            id: 'log_' + Date.now(),
            timestamp: new Date().toLocaleTimeString(),
            text: `Trade Event: ${owner.name} stole 1 ${stolenRes || 'resource'} from ${victim.name}.`,
            type: 'event',
          },
          ...state.log,
        ],
      };
    }
    return {
      ...state,
      currentEventMessage: 'Trade Event rolled, but no player currently holds Trade Advantage.',
    };
  }

  if (die === 'celebration') {
    // Celebration: Player with most skill points gets 1 resource, or both if tied
    const p1Skill = state.players.p1.skillPoints;
    const p2Skill = state.players.p2.skillPoints;

    let p1 = state.players.p1;
    let p2 = state.players.p2;

    if (p1Skill > p2Skill) {
      p1 = addResource(p1, 'gold', 1);
    } else if (p2Skill > p1Skill) {
      p2 = addResource(p2, 'gold', 1);
    } else {
      p1 = addResource(p1, 'gold', 1);
      p2 = addResource(p2, 'gold', 1);
    }

    return {
      ...state,
      players: { p1, p2 },
      currentEventMessage: 'Celebration! Highest skill point owner received +1 resource.',
      log: [
        {
          id: 'log_' + Date.now(),
          timestamp: new Date().toLocaleTimeString(),
          text: 'Celebration Event resolved.',
          type: 'event',
        },
        ...state.log,
      ],
    };
  }

  if (die === 'event_card') {
    // Draw event card from event deck
    if (state.eventDeck.length === 0) return state;
    const [topEvent, ...restDeck] = state.eventDeck;

    if (topEvent.id === 'ev_yule') {
      // Re-prepare event deck with Yule card placed 3 cards from bottom
      const newEventsWithoutYule = shuffle(EVENT_CARDS.filter(c => c.id !== 'ev_yule'));
      const b3 = newEventsWithoutYule.slice(0, 3);
      const topR = newEventsWithoutYule.slice(3);
      const freshDeck = [...topR, topEvent, ...b3];

      return {
        ...state,
        eventDeck: freshDeck,
        currentEventMessage: 'Yule Card drawn! Event Deck reshuffled.',
        log: [
          {
            id: 'log_' + Date.now(),
            timestamp: new Date().toLocaleTimeString(),
            text: 'Yule Card drawn: Event deck reshuffled.',
            type: 'event',
          },
          ...state.log,
        ],
      };
    }

    // Default event card effect (e.g. Gift for Prince, Traveling Merchant, etc.)
    let p1 = state.players.p1;
    let p2 = state.players.p2;

    if (topEvent.id === 'ev_gift_for_prince') {
      // Gain 1 gold per unit with strength >= 1
      const p1Units = p1.principality.filter(item => (item.card.strengthPoints || 0) >= 1).length;
      const p2Units = p2.principality.filter(item => (item.card.strengthPoints || 0) >= 1).length;
      p1 = addResource(p1, 'gold', p1Units);
      p2 = addResource(p2, 'gold', p2Units);
    } else {
      // Default choice reward: +1 gold each
      p1 = addResource(p1, 'gold', 1);
      p2 = addResource(p2, 'gold', 1);
    }

    return {
      ...state,
      eventDeck: [...restDeck, topEvent], // Put resolved card at bottom of event deck
      players: { p1, p2 },
      currentEventMessage: `Event Card Drawn: ${topEvent.name} - ${topEvent.description}`,
      log: [
        {
          id: 'log_' + Date.now(),
          timestamp: new Date().toLocaleTimeString(),
          text: `Event Card: ${topEvent.name} (${topEvent.description})`,
          type: 'event',
        },
        ...state.log,
      ],
    };
  }

  return state;
}

// Build Center Card (Road, Settlement, City)
export function buildCenterCard(state: GameState, cardType: 'road' | 'settlement' | 'city', pos: GridPos): GameState {
  if (state.phase !== 'action') return state;

  const activePlayer = state.players[state.activePlayerId];
  const cardTemplate = CENTER_CARDS[cardType];

  if (state.centerPiles[`${cardType}s` as 'roads' | 'settlements' | 'cities'] <= 0) {
    return state;
  }

  if (!canAfford(activePlayer, cardTemplate.cost)) {
    return state;
  }

  let updatedPlayer = payCost(activePlayer, cardTemplate.cost);
  let updatedCenterPiles = { ...state.centerPiles };
  updatedCenterPiles[`${cardType}s` as 'roads' | 'settlements' | 'cities'] -= 1;

  if (cardType === 'road') {
    updatedPlayer.principality = [...updatedPlayer.principality, { card: cardTemplate, pos }];
  } else if (cardType === 'settlement') {
    updatedPlayer.principality = [...updatedPlayer.principality, { card: cardTemplate, pos }];
    // Draw 2 top cards from region stack and place at open corners above & below
    if (updatedCenterPiles.regions.length >= 2) {
      const [reg1, reg2, ...restRegions] = updatedCenterPiles.regions;
      updatedCenterPiles.regions = restRegions;

      const regPos1: GridPos = { row: -1, col: pos.col };
      const regPos2: GridPos = { row: 1, col: pos.col };

      updatedPlayer.principality.push(
        { card: reg1, pos: regPos1, resourceCount: 0 },
        { card: reg2, pos: regPos2, resourceCount: 0 }
      );
    }
  } else if (cardType === 'city') {
    // Replace settlement at pos with City
    updatedPlayer.principality = updatedPlayer.principality.map(item => {
      if (posEquals(item.pos, pos) && item.card.type === 'settlement') {
        return { ...item, card: cardTemplate };
      }
      return item;
    });
    // Return settlement card to center pile
    updatedCenterPiles.settlements += 1;
  }

  const newState: GameState = {
    ...state,
    centerPiles: updatedCenterPiles,
    players: {
      ...state.players,
      [state.activePlayerId]: updatedPlayer,
    },
    log: [
      {
        id: 'log_' + Date.now(),
        timestamp: new Date().toLocaleTimeString(),
        text: `${activePlayer.name} built a ${cardTemplate.name} at (${pos.col}, ${pos.row}).`,
        type: 'build',
      },
      ...state.log,
    ],
  };

  return updatePointsAndTokens(newState);
}

// Play Expansion Card from Hand
export function playCardFromHand(state: GameState, cardId: string, targetPos?: GridPos): GameState {
  if (state.phase !== 'action') return state;

  const activePlayer = state.players[state.activePlayerId];
  const cardIndex = activePlayer.hand.findIndex(c => c.id === cardId);
  if (cardIndex === -1) return state;

  const card = activePlayer.hand[cardIndex];

  // Action Cards (played immediately and discarded)
  if (card.type === 'action') {
    let updatedPlayer = { ...activePlayer };
    updatedPlayer.hand = updatedPlayer.hand.filter((_, idx) => idx !== cardIndex);

    // Simple action card effects
    if (card.id.startsWith('a_goldsmith')) {
      if (getAvailableResources(updatedPlayer).gold >= 3) {
        updatedPlayer = payCost(updatedPlayer, { gold: 3 });
        updatedPlayer = addResource(updatedPlayer, 'lumber', 1);
        updatedPlayer = addResource(updatedPlayer, 'brick', 1);
      }
    } else if (card.id.startsWith('a_merchant_caravan')) {
      const totalRes = getTotalResources(updatedPlayer);
      if (totalRes >= 2) {
        // Discard 2 resources and gain 2 lumber/grain
        const avail = getAvailableResources(updatedPlayer);
        let count = 0;
        for (const res of ['lumber', 'grain', 'brick', 'ore', 'wool', 'gold'] as ResourceType[]) {
          if (count >= 2) break;
          if (avail[res] > 0) {
            const deduct = Math.min(avail[res], 2 - count);
            updatedPlayer = payCost(updatedPlayer, { [res]: deduct });
            count += deduct;
          }
        }
        updatedPlayer = addResource(updatedPlayer, 'lumber', 1);
        updatedPlayer = addResource(updatedPlayer, 'grain', 1);
      }
    }

    return {
      ...state,
      discardPile: [card, ...state.discardPile],
      players: {
        ...state.players,
        [state.activePlayerId]: updatedPlayer,
      },
      log: [
        {
          id: 'log_' + Date.now(),
          timestamp: new Date().toLocaleTimeString(),
          text: `${activePlayer.name} played action card: ${card.name}`,
          type: 'action',
        },
        ...state.log,
      ],
    };
  }

  // Expansion Cards (Building / Unit)
  if (!targetPos) return state;
  if (!canAfford(activePlayer, card.cost)) return state;

  // Check 1x unique constraint
  if (card.isUnique1x) {
    const exists = activePlayer.principality.some(p => p.card.id === card.id);
    if (exists) return state;
  }

  let updatedPlayer = payCost(activePlayer, card.cost);
  updatedPlayer.hand = updatedPlayer.hand.filter((_, idx) => idx !== cardIndex);
  updatedPlayer.principality = [...updatedPlayer.principality, { card, pos: targetPos }];

  const newState: GameState = {
    ...state,
    players: {
      ...state.players,
      [state.activePlayerId]: updatedPlayer,
    },
    log: [
      {
        id: 'log_' + Date.now(),
        timestamp: new Date().toLocaleTimeString(),
        text: `${activePlayer.name} built ${card.name} at (${targetPos.col}, ${targetPos.row})`,
        type: 'build',
      },
      ...state.log,
    ],
  };

  return updatePointsAndTokens(newState);
}

// Trade resources (3:1 standard or 2:1 with trade ship)
export function tradeResources(
  state: GameState,
  offerType: ResourceType,
  receiveType: ResourceType
): GameState {
  if (state.phase !== 'action') return state;

  const activePlayer = state.players[state.activePlayerId];
  const available = getAvailableResources(activePlayer);

  // Check if player has matching Trade Ship (2:1 rate)
  const hasTradeShip = activePlayer.principality.some(
    p => p.card.type === 'unit_ship' && p.card.shipResourceType === offerType
  );
  const requiredOffer = hasTradeShip ? 2 : 3;

  if (available[offerType] < requiredOffer) return state;

  let updatedPlayer = payCost(activePlayer, { [offerType]: requiredOffer });
  updatedPlayer = addResource(updatedPlayer, receiveType, 1);

  return {
    ...state,
    players: {
      ...state.players,
      [state.activePlayerId]: updatedPlayer,
    },
    log: [
      {
        id: 'log_' + Date.now(),
        timestamp: new Date().toLocaleTimeString(),
        text: `${activePlayer.name} traded ${requiredOffer} ${offerType} for 1 ${receiveType}.`,
        type: 'trade',
      },
      ...state.log,
    ],
  };
}

// End turn (replenishes hand up to limit and transitions turn)
export function endTurn(state: GameState): GameState {
  if (state.phase !== 'action') return state;

  let activePlayer = state.players[state.activePlayerId];
  const newDrawStacks = state.drawStacks.map(s => [...s]);

  // Draw cards if below hand limit
  while (activePlayer.hand.length < activePlayer.handLimit) {
    // Find non-empty draw stack
    const availableStackIdx = newDrawStacks.findIndex(s => s.length > 0);
    if (availableStackIdx === -1) break;

    const drawnCard = newDrawStacks[availableStackIdx].shift()!;
    activePlayer.hand.push(drawnCard);
  }

  // If hand has excess cards, player must discard or go to exchange phase
  const nextPlayerId = state.activePlayerId === 'p1' ? 'p2' : 'p1';

  const newState: GameState = {
    ...state,
    activePlayerId: nextPlayerId,
    phase: 'roll',
    turnCount: state.turnCount + 1,
    productionDie: null,
    eventDie: null,
    currentEventMessage: null,
    drawStacks: newDrawStacks,
    players: {
      ...state.players,
      [state.activePlayerId]: activePlayer,
    },
    log: [
      {
        id: 'log_' + Date.now(),
        timestamp: new Date().toLocaleTimeString(),
        text: `${activePlayer.name} ended turn. Turn passed to ${state.players[nextPlayerId].name}.`,
        type: 'turn',
      },
      ...state.log,
    ],
  };

  return updatePointsAndTokens(newState);
}

// Exchange 1 card from hand with a draw stack
export function exchangeCardFromHand(
  state: GameState,
  handCardId: string,
  targetStackIndex: number,
  searchAndPayTwo: boolean
): GameState {
  if (state.phase !== 'action') return state;

  let activePlayer = state.players[state.activePlayerId];
  const cardIndex = activePlayer.hand.findIndex(c => c.id === handCardId);
  if (cardIndex === -1) return state;

  const stack = state.drawStacks[targetStackIndex];
  if (!stack || stack.length === 0) return state;

  // Check parish hall discount (1 resource cost instead of 2 for search)
  const hasParishHall = activePlayer.principality.some(p => p.card.id.startsWith('b_parish_hall'));
  const searchCost = hasParishHall ? 1 : 2;

  if (searchAndPayTwo) {
    const totalRes = getTotalResources(activePlayer);
    if (totalRes < searchCost) return state;

    // Pay searchCost resources
    const avail = getAvailableResources(activePlayer);
    let paid = 0;
    for (const res of ['lumber', 'grain', 'brick', 'ore', 'wool', 'gold'] as ResourceType[]) {
      if (paid >= searchCost) break;
      if (avail[res] > 0) {
        const deduct = Math.min(avail[res], searchCost - paid);
        activePlayer = payCost(activePlayer, { [res]: deduct });
        paid += deduct;
      }
    }
  }

  const newDrawStacks = state.drawStacks.map(s => [...s]);
  const handCard = activePlayer.hand[cardIndex];

  // Remove card from hand and place at bottom of chosen draw stack
  activePlayer.hand = activePlayer.hand.filter((_, idx) => idx !== cardIndex);
  newDrawStacks[targetStackIndex].push(handCard);

  // Take top card from stack
  const drawn = newDrawStacks[targetStackIndex].shift()!;
  activePlayer.hand.push(drawn);

  return {
    ...state,
    drawStacks: newDrawStacks,
    players: {
      ...state.players,
      [state.activePlayerId]: activePlayer,
    },
    log: [
      {
        id: 'log_' + Date.now(),
        timestamp: new Date().toLocaleTimeString(),
        text: `${activePlayer.name} exchanged a card with Draw Stack ${targetStackIndex + 1}.`,
        type: 'action',
      },
      ...state.log,
    ],
  };
}
