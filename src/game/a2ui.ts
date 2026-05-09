// A2UI Protocol Handlers for Agent-Controlled Game
// Allows Hermes/agents to connect and control the game in real-time

import type { TileType, Tile, GameState } from './map';
import { isWalkable, setTile, getTile, generateMap, MAP_PRESETS } from './map';

// ============================================================================
// A2UI Payload Types
// ============================================================================

export interface A2UICommand {
  type: string;
  payload: Record<string, unknown>;
}

export interface A2UIResponse {
  type: string;
  status: 'ok' | 'error';
  data: Record<string, unknown>;
  message?: string;
}

// ============================================================================
// Command Handlers
// ============================================================================

export interface GameContext {
  state: GameState;
  onStateChange: (state: GameState) => void;
}

// Generate or modify map
function handleGenerateMap(ctx: GameContext, payload: Record<string, unknown>): A2UIResponse {
  const { seed, width, height, palette } = payload;

  const config = {
    id: payload.mapId as string || 'ai-generated',
    name: payload.mapName as string || 'AI Map',
    width: (width as number) || 40,
    height: (height as number) || 30,
    seed: (seed as number) || Date.now(),
    tileScale: 32,
    spawnX: Math.floor(((width as number) || 40) / 2),
    spawnY: Math.floor(((height as number) || 30) / 2),
    palette: (palette as 'kanto' | 'johto' | 'hoenn') || 'kanto',
  };

  ctx.state.map = generateMap(config);
  ctx.state.playerX = config.spawnX;
  ctx.state.playerY = config.spawnY;
  ctx.onStateChange({ ...ctx.state });

  return {
    type: 'map_generated',
    status: 'ok',
    data: { mapId: config.id, width: config.width, height: config.height },
  };
}

// Place a tile at specific position
function handlePlaceTile(ctx: GameContext, payload: Record<string, unknown>): A2UIResponse {
  const { x, y, type } = payload;

  if (x === undefined || y === undefined || !type) {
    return { type: 'place_tile', status: 'error', data: {}, message: 'x, y, and type required' };
  }

  const tile: Tile = {
    type: type as TileType,
    variant: (payload.variant as number) || 0,
    discovered: true,
    items: (payload.items as string[]) || [],
    event: payload.event as string | undefined,
  };

  setTile(ctx.state.map, x as number, y as number, tile);
  ctx.onStateChange({ ...ctx.state });

  return {
    type: 'tile_placed',
    status: 'ok',
    data: { x, y, type },
  };
}

// Place item on map
function handlePlaceItem(ctx: GameContext, payload: Record<string, unknown>): A2UIResponse {
  const { x, y, itemId } = payload;

  if (x === undefined || y === undefined || !itemId) {
    return { type: 'place_item', status: 'error', data: {}, message: 'x, y, and itemId required' };
  }

  const tile = getTile(ctx.state.map, x as number, y as number);
  if (!tile) {
    return { type: 'place_item', status: 'error', data: {}, message: 'Tile not found' };
  }

  tile.items = [...(tile.items || []), itemId as string];
  tile.discovered = true;
  ctx.onStateChange({ ...ctx.state });

  return {
    type: 'item_placed',
    status: 'ok',
    data: { x, y, itemId },
  };
}

// Trigger event at position
function handleTriggerEvent(ctx: GameContext, payload: Record<string, unknown>): A2UIResponse {
  const { x, y, eventType } = payload;

  const tile = getTile(ctx.state.map, x as number, y as number);
  if (!tile) {
    return { type: 'trigger_event', status: 'error', data: {}, message: 'Tile not found' };
  }

  tile.event = eventType as string;
  ctx.state.events.push(`${eventType}@${x},${y}`);
  ctx.onStateChange({ ...ctx.state });

  return {
    type: 'event_triggered',
    status: 'ok',
    data: { x, y, eventType },
  };
}

// Move player (agent controlled)
function handleMovePlayer(ctx: GameContext, payload: Record<string, unknown>): A2UIResponse {
  const { dx, dy } = payload;
  const newX = ctx.state.playerX + (dx as number);
  const newY = ctx.state.playerY + (dy as number);

  const tile = getTile(ctx.state.map, newX, newY);
  if (!tile || !isWalkable(tile.type)) {
    return { type: 'move', status: 'error', data: {}, message: 'Cannot move there' };
  }

  ctx.state.playerX = newX;
  ctx.state.playerY = newY;
  ctx.state.facing = (dx as number) > 0 ? 'right' : (dx as number) < 0 ? 'left' : (dy as number) > 0 ? 'down' : 'up';
  ctx.onStateChange({ ...ctx.state });

  // Check for items
  if (tile.items && tile.items.length > 0) {
    ctx.state.items = [...ctx.state.items, ...tile.items];
    tile.items = [];
    ctx.onStateChange({ ...ctx.state });
  }

  // Check for warp
  if (tile.event === 'warp') {
    return {
      type: 'move',
      status: 'ok',
      data: { x: newX, y: newY, warp: true },
      message: 'Found a warp point!',
    };
  }

  return {
    type: 'move',
    status: 'ok',
    data: { x: newX, y: newY },
  };
}

// Switch to preset map
function handleSwitchMap(ctx: GameContext, payload: Record<string, unknown>): A2UIResponse {
  const mapId = payload.mapId as string;
  const preset = MAP_PRESETS.find(p => p.id === mapId);

  if (!preset) {
    return { type: 'switch_map', status: 'error', data: {}, message: `Map not found: ${mapId}` };
  }

  ctx.state.map = generateMap(preset);
  ctx.state.playerX = preset.spawnX;
  ctx.state.playerY = preset.spawnY;
  ctx.onStateChange({ ...ctx.state });

  return {
    type: 'map_switched',
    status: 'ok',
    data: { mapId: preset.id, name: preset.name },
  };
}

// Spawn encounter
function handleSpawnEncounter(ctx: GameContext, payload: Record<string, unknown>): A2UIResponse {
  const { petId, x, y } = payload;

  ctx.state.encounters++;

  // Generate a path to spawn the pet
  const spawnX = (x as number) || ctx.state.playerX + (Math.random() > 0.5 ? 5 : -5);
  const spawnY = (y as number) || ctx.state.playerY + (Math.random() > 0.5 ? 3 : -3);

  const tile = getTile(ctx.state.map, spawnX, spawnY);
  if (tile) {
    tile.event = `encounter:${petId}`;
    tile.items = [...(tile.items || []), 'mystery'];
    ctx.onStateChange({ ...ctx.state });
  }

  return {
    type: 'encounter_spawned',
    status: 'ok',
    data: { x: spawnX, y: spawnY, petId },
  };
}

// Execute a sequence of commands
function handleBatch(ctx: GameContext, payload: Record<string, unknown>): A2UIResponse {
  const commands = payload.commands as A2UICommand[];
  if (!commands || !Array.isArray(commands)) {
    return { type: 'batch', status: 'error', data: {}, message: 'commands array required' };
  }

  const results: A2UIResponse[] = [];
  for (const cmd of commands) {
    const result = handleCommand(ctx, cmd);
    results.push(result);
  }

  return {
    type: 'batch_complete',
    status: 'ok',
    data: { results: results.length },
  };
}

// Get current game state
function handleGetState(_ctx: GameContext, _payload: Record<string, unknown>): A2UIResponse {
  return {
    type: 'state',
    status: 'ok',
    data: {
      playerX: _ctx.state.playerX,
      playerY: _ctx.state.playerY,
      mapSize: _ctx.state.map.size,
      events: _ctx.state.events.length,
      items: _ctx.state.items.length,
      encounters: _ctx.state.encounters,
    },
  };
}

// ============================================================================
// Command Router
// ============================================================================

const HANDLERS: Record<string, (ctx: GameContext, payload: Record<string, unknown>) => A2UIResponse> = {
  generate_map: handleGenerateMap,
  place_tile: handlePlaceTile,
  place_item: handlePlaceItem,
  trigger_event: handleTriggerEvent,
  move_player: handleMovePlayer,
  switch_map: handleSwitchMap,
  spawn_encounter: handleSpawnEncounter,
  batch: handleBatch,
  get_state: handleGetState,
};

export function handleCommand(ctx: GameContext, command: A2UICommand): A2UIResponse {
  const handler = HANDLERS[command.type];
  if (!handler) {
    return {
      type: command.type,
      status: 'error',
      data: {},
      message: `Unknown command: ${command.type}`,
    };
  }

  try {
    return handler(ctx, command.payload);
  } catch (e) {
    return {
      type: command.type,
      status: 'error',
      data: {},
      message: (e as Error).message,
    };
  }
}

// ============================================================================
// Global A2UI Bridge (for Hermes agent communication)
// ============================================================================

export function setupA2UIBridge(ctx: GameContext): void {
  // Listen for A2UI commands from agents
  window.addEventListener('message', (event) => {
    if (event.data?.type === 'a2ui_command') {
      const command = event.data.command as A2UICommand;
      const response = handleCommand(ctx, command);

      // Send response back
      window.postMessage({
        type: 'a2ui_response',
        response,
      }, '*');
    }
  });

  // Also expose on window for direct access
  (window as unknown as Record<string, unknown>).__a2ui = {
    execute: (command: A2UICommand) => handleCommand(ctx, command),
    getState: () => handleCommand(ctx, { type: 'get_state', payload: {} }),
    commandTypes: Object.keys(HANDLERS),
  };
}

// Example A2UI commands that Hermes can send:
//
// 1. Generate a new map:
//    { type: 'generate_map', payload: { seed: 123, width: 50, height: 40, palette: 'kanto' } }
//
// 2. Place tiles:
//    { type: 'place_tile', payload: { x: 10, y: 10, type: 'building' } }
//
// 3. Place items:
//    { type: 'place_item', payload: { x: 10, y: 10, itemId: 'oran-berry' } }
//
// 4. Move player:
//    { type: 'move_player', payload: { dx: 1, dy: 0 } }
//
// 5. Switch to preset map:
//    { type: 'switch_map', payload: { mapId: 'pallet-town' } }
//
// 6. Spawn encounter:
//    { type: 'spawn_encounter', payload: { petId: 'pikachu', x: 15, y: 20 } }
//
// 7. Batch commands:
//    { type: 'batch', payload: { commands: [...] } }
