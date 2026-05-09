// Tile-based Map System with Procedural Generation

export type TileType =
  | 'grass'
  | 'grass-dark'
  | 'sand'
  | 'water'
  | 'water-deep'
  | 'path'
  | 'path-light'
  | 'tree'
  | 'tree-pine'
  | 'tree-dead'
  | 'flower'
  | 'flower-red'
  | 'flower-blue'
  | 'rock'
  | 'rock-moss'
  | 'building'
  | 'building-door'
  | 'fence'
  | 'bridge'
  | 'sign'
  | 'warp'
  | 'mystery'
  | 'void';

export interface Tile {
  type: TileType;
  variant: number; // visual variation
  discovered: boolean; // fog of war
  event?: string; // triggered event
  items?: string[]; // items on ground
}

export interface MapConfig {
  id: string;
  name: string;
  width: number;
  height: number;
  seed: number;
  tileScale: number; // pixel size per tile
  spawnX: number;
  spawnY: number;
  palette: 'kanto' | 'johto' | 'hoenn' | 'custom';
}

export interface GameState {
  map: Map<string, Tile>;
  playerX: number;
  playerY: number;
  facing: 'up' | 'down' | 'left' | 'right';
  moving: boolean;
  moveProgress: number;
  events: string[];
  items: string[];
  encounters: number;
}

// Tile color palettes
const PALETTES: Record<string, Record<TileType, string>> = {
  kanto: {
    'grass': '#8BC34A',
    'grass-dark': '#689F38',
    'sand': '#FFE082',
    'water': '#42A5F5',
    'water-deep': '#1565C0',
    'path': '#D7CCC8',
    'path-light': '#EFEBE9',
    'tree': '#2E7D32',
    'tree-pine': '#1B5E20',
    'tree-dead': '#5D4037',
    'flower': '#8BC34A',
    'flower-red': '#8BC34A',
    'flower-blue': '#8BC34A',
    'rock': '#9E9E9E',
    'rock-moss': '#757575',
    'building': '#BCAAA4',
    'building-door': '#4E342E',
    'fence': '#8D6E63',
    'bridge': '#A1887F',
    'sign': '#795548',
    'warp': '#E040FB',
    'mystery': '#FF6F00',
    'void': '#212121',
  },
  johto: {
    'grass': '#AED581',
    'grass-dark': '#8BC34A',
    'sand': '#FFECB3',
    'water': '#64B5F6',
    'water-deep': '#1976D2',
    'path': '#D7CCC8',
    'path-light': '#F5F5F5',
    'tree': '#388E3C',
    'tree-pine': '#2E7D32',
    'tree-dead': '#6D4C41',
    'flower': '#AED581',
    'flower-red': '#AED581',
    'flower-blue': '#AED581',
    'rock': '#BDBDBD',
    'rock-moss': '#9E9E9E',
    'building': '#D7CCC8',
    'building-door': '#5D4037',
    'fence': '#A1887F',
    'bridge': '#BCAAA4',
    'sign': '#8D6E63',
    'warp': '#E040FB',
    'mystery': '#FF8F00',
    'void': '#263238',
  },
  hoenn: {
    'grass': '#66BB6A',
    'grass-dark': '#4CAF50',
    'sand': '#FFD54F',
    'water': '#29B6F6',
    'water-deep': '#0277BD',
    'path': '#D7CCC8',
    'path-light': '#FFF8E1',
    'tree': '#1B5E20',
    'tree-pine': '#004D40',
    'tree-dead': '#4E342E',
    'flower': '#66BB6A',
    'flower-red': '#66BB6A',
    'flower-blue': '#66BB6A',
    'rock': '#78909C',
    'rock-moss': '#546E7A',
    'building': '#BCAAA4',
    'building-door': '#3E2723',
    'fence': '#8D6E63',
    'bridge': '#A1887F',
    'sign': '#6D4C41',
    'warp': '#AA00FF',
    'mystery': '#FF6F00',
    'void': '#1A237E',
  },
  custom: {} as Record<TileType, string>,
};

/** Get a tile color palette by name. Falls back to kanto. */
export function getPalette(name: string): Record<TileType, string> {
  return PALETTES[name] || PALETTES.kanto;
}

// Seeded random number generator
function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xFFFFFFFF;
    return (s >>> 0) / 0xFFFFFFFF;
  };
}

// Check if a tile is walkable
export function isWalkable(type: TileType): boolean {
  const walkable = new Set<TileType>([
    'grass', 'grass-dark', 'sand', 'path', 'path-light',
    'flower', 'flower-red', 'flower-blue', 'bridge', 'warp',
  ]);
  return walkable.has(type);
}

// Generate a tile map with procedural generation
export function generateMap(config: MapConfig): Map<string, Tile> {
  const tiles = new Map<string, Tile>();
  const rng = seededRandom(config.seed);
  const { width, height } = config;

  // First pass: base terrain
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const key = `${x},${y}`;
      const r = rng();
      let type: TileType;

      // Create interesting terrain patterns
      if (r < 0.55) type = 'grass';
      else if (r < 0.65) type = 'grass-dark';
      else if (r < 0.72) type = 'path';
      else if (r < 0.78) type = 'sand';
      else if (r < 0.85) type = 'tree';
      else if (r < 0.88) type = 'rock';
      else if (r < 0.92) type = 'flower';
      else if (r < 0.94) type = 'water';
      else if (r < 0.96) type = 'flower-red';
      else if (r < 0.98) type = 'flower-blue';
      else type = 'tree-pine';

      tiles.set(key, {
        type,
        variant: Math.floor(rng() * 4),
        discovered: false,
        items: [],
      });
    }
  }

  // Second pass: create paths and features
  // Main path through center
  for (let i = 0; i < width; i++) {
    const key = `${i},${Math.floor(height / 2)}`;
    const tile = tiles.get(key);
    if (tile && isWalkable(tile.type) === false) continue;
    if (tile) {
      tile.type = 'path';
      tile.variant = 0;
    }
  }

  // Secondary paths
  for (let i = 0; i < height; i++) {
    const key = `${Math.floor(width / 3)},${i}`;
    const tile = tiles.get(key);
    if (tile) { tile.type = 'path'; tile.variant = 0; }
  }

  // Add buildings
  const buildings = [
    { x: 5, y: 3, w: 3, h: 3 },
    { x: width - 8, y: height - 6, w: 3, h: 3 },
    { x: Math.floor(width / 2) - 1, y: Math.floor(height / 2) - 5, w: 3, h: 3 },
  ];

  for (const b of buildings) {
    for (let by = 0; by < b.h; by++) {
      for (let bx = 0; bx < b.w; bx++) {
        const key = `${b.x + bx},${b.y + by}`;
        const tile = tiles.get(key);
        if (tile) {
          if (bx === Math.floor(b.w / 2) && by === b.h - 1) {
            tile.type = 'building-door';
          } else {
            tile.type = 'building';
          }
          tile.variant = Math.floor(rng() * 3);
        }
      }
    }
  }

  // Add warps
  const warpPositions = [
    { x: 0, y: Math.floor(height / 2) },
    { x: width - 1, y: Math.floor(height / 2) },
  ];
  for (const wp of warpPositions) {
    const key = `${wp.x},${wp.y}`;
    const tile = tiles.get(key);
    if (tile) {
      tile.type = 'warp';
      tile.event = 'warp';
    }
  }

  // Spawn area clear
  const spawnClear = 3;
  for (let dy = -spawnClear; dy <= spawnClear; dy++) {
    for (let dx = -spawnClear; dx <= spawnClear; dx++) {
      const x = config.spawnX + dx;
      const y = config.spawnY + dy;
      if (x >= 0 && x < width && y >= 0 && y < height) {
        const key = `${x},${y}`;
        const tile = tiles.get(key);
        if (tile && !isWalkable(tile.type) && tile.type !== 'building' && tile.type !== 'building-door') {
          tile.type = 'path';
          tile.variant = 0;
        }
      }
    }
  }

  return tiles;
}

// Expand map as player explores (procedural generation at edges)
export function expandMap(
  tiles: Map<string, Tile>,
  playerX: number,
  playerY: number,
  viewRadius: number,
  seed: number,
): Map<string, Tile> {
  const expanded = new Map(tiles);
  const rng = seededRandom(seed + playerX * 1000 + playerY);

  for (let dy = -viewRadius; dy <= viewRadius; dy++) {
    for (let dx = -viewRadius; dx <= viewRadius; dx++) {
      const x = playerX + dx;
      const y = playerY + dy;
      const key = `${x},${y}`;

      if (!expanded.has(key)) {
        const r = rng();
        let type: TileType;

        if (r < 0.50) type = 'grass';
        else if (r < 0.60) type = 'grass-dark';
        else if (r < 0.68) type = 'path';
        else if (r < 0.75) type = 'tree';
        else if (r < 0.80) type = 'sand';
        else if (r < 0.85) type = 'rock';
        else if (r < 0.90) type = 'flower';
        else if (r < 0.94) type = 'water';
        else if (r < 0.97) type = 'flower-red';
        else type = 'tree-pine';

        expanded.set(key, {
          type,
          variant: Math.floor(rng() * 4),
          discovered: false,
          items: [],
        });
      }
    }
  }

  return expanded;
}

// Reveal tiles around player (fog of war)
export function revealAround(
  tiles: Map<string, Tile>,
  playerX: number,
  playerY: number,
  radius: number,
): Map<string, Tile> {
  const revealed = new Map(tiles);

  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > radius) continue;

      const x = playerX + dx;
      const y = playerY + dy;
      const key = `${x},${y}`;
      const tile = revealed.get(key);

      if (tile) {
        tile.discovered = true;

        // Chance to find items
        if (!tile.items || tile.items.length === 0) {
          const itemRng = seededRandom(x * 7919 + y * 104729);
          if (itemRng() < 0.05) {
            const items = ['oran-berry', 'potion', 'star', 'heart', 'shell'];
            tile.items = [items[Math.floor(itemRng() * items.length)]];
          }
        }
      }
    }
  }

  return revealed;
}

// Get tile at position
export function getTile(tiles: Map<string, Tile>, x: number, y: number): Tile | undefined {
  return tiles.get(`${x},${y}`);
}

// Set tile at position
export function setTile(tiles: Map<string, Tile>, x: number, y: number, tile: Tile): void {
  tiles.set(`${x},${y}`, tile);
}

// Get visible tiles for rendering
export function getVisibleTiles(
  tiles: Map<string, Tile>,
  centerX: number,
  centerY: number,
  viewWidth: number,
  viewHeight: number,
  tileSize: number,
): { x: number; y: number; tile: Tile; screenX: number; screenY: number }[] {
  const visible: { x: number; y: number; tile: Tile; screenX: number; screenY: number }[] = [];

  const halfW = Math.ceil(viewWidth / tileSize / 2) + 2;
  const halfH = Math.ceil(viewHeight / tileSize / 2) + 2;

  for (let dy = -halfH; dy <= halfH; dy++) {
    for (let dx = -halfW; dx <= halfW; dx++) {
      const tileX = centerX + dx;
      const tileY = centerY + dy;
      const tile = tiles.get(`${tileX},${tileY}`);

      if (tile) {
        const screenX = (tileX - centerX) * tileSize + viewWidth / 2 - tileSize / 2;
        const screenY = (tileY - centerY) * tileSize + viewHeight / 2 - tileSize / 2;

        visible.push({
          x: tileX,
          y: tileY,
          tile,
          screenX,
          screenY,
        });
      }
    }
  }

  return visible;
}

export const MAP_PRESETS: MapConfig[] = [
  {
    id: 'pallet-town',
    name: 'Pallet Town',
    width: 40,
    height: 30,
    seed: 42,
    tileScale: 32,
    spawnX: 5,
    spawnY: 15,
    palette: 'kanto',
  },
  {
    id: 'viridian-forest',
    name: 'Viridian Forest',
    width: 60,
    height: 80,
    seed: 137,
    tileScale: 32,
    spawnX: 5,
    spawnY: 70,
    palette: 'johto',
  },
  {
    id: 'mt-moon',
    name: 'Mt. Moon',
    width: 50,
    height: 50,
    seed: 256,
    tileScale: 32,
    spawnX: 25,
    spawnY: 45,
    palette: 'hoenn',
  },
  {
    id: 'cerulean-city',
    name: 'Cerulean City',
    width: 45,
    height: 35,
    seed: 512,
    tileScale: 32,
    spawnX: 20,
    spawnY: 20,
    palette: 'kanto',
  },
  {
    id: 'safari-zone',
    name: 'Safari Zone',
    width: 70,
    height: 70,
    seed: 777,
    tileScale: 32,
    spawnX: 35,
    spawnY: 35,
    palette: 'hoenn',
  },
];
