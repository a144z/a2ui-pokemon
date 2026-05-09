import React, { useRef, useEffect, useState, useCallback } from 'react';
import type { Tile, TileType, GameState, MapConfig } from './map';
import { getTile, getVisibleTiles, isWalkable, MAP_PRESETS, getPalette } from './map';
import { setupA2UIBridge, handleCommand, type GameContext } from './a2ui';

interface GameRendererProps {
  gameState: GameState;
  mapConfig: MapConfig;
  onStateChange: (state: GameState) => void;
  width: number;
  height: number;
}

// Tile sprite renderer
function renderTile(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tile: Tile,
  tileSize: number,
  palette: Record<TileType, string>,
  playerX: number,
  playerY: number,
): void {
  const px = x * tileSize;
  const py = y * tileSize;
  const baseColor = palette[tile.type] || palette['void'] || '#212121';

  // Draw base tile
  ctx.fillStyle = baseColor;
  ctx.fillRect(px, py, tileSize, tileSize);

  // Draw tile details
  switch (tile.type) {
    case 'grass':
    case 'grass-dark':
      // Grass texture
      ctx.fillStyle = tile.variant % 2 === 0 ? '#4CAF50' : '#66BB6A';
      for (let i = 0; i < 3; i++) {
        const gx = px + 4 + (tile.variant * 8 + i * 10) % 24;
        const gy = py + 8 + (tile.variant * 5 + i * 7) % 16;
        ctx.fillRect(gx, gy, 2, 4);
      }
      break;

    case 'tree':
    case 'tree-pine':
      // Tree trunk
      ctx.fillStyle = '#5D4037';
      ctx.fillRect(px + 12, py + 20, 8, 12);
      // Tree crown
      ctx.fillStyle = tile.type === 'tree' ? '#2E7D32' : '#1B5E20';
      ctx.beginPath();
      ctx.arc(px + 16, py + 12, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = tile.type === 'tree' ? '#388E3C' : '#2E7D32';
      ctx.beginPath();
      ctx.arc(px + 14, py + 10, 8, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'water':
    case 'water-deep':
      // Water animation
      ctx.fillStyle = tile.type === 'water' ? '#64B5F6' : '#1976D2';
      ctx.fillRect(px, py, tileSize, tileSize);
      // Waves
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 2; i++) {
        const wy = py + 8 + i * 12;
        ctx.beginPath();
        ctx.moveTo(px + 4, wy);
        ctx.lineTo(px + 12, wy - 2);
        ctx.lineTo(px + 20, wy);
        ctx.lineTo(px + 28, wy - 2);
        ctx.stroke();
      }
      break;

    case 'flower':
    case 'flower-red':
    case 'flower-blue':
      // Flower
      const flowerColor = tile.type === 'flower-red' ? '#F44336' : tile.type === 'flower-blue' ? '#2196F3' : '#E91E63';
      ctx.fillStyle = '#8BC34A';
      ctx.fillRect(px + 15, py + 16, 2, 12);
      ctx.fillStyle = flowerColor;
      ctx.beginPath();
      ctx.arc(px + 16, py + 14, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFEB3B';
      ctx.beginPath();
      ctx.arc(px + 16, py + 14, 2, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'rock':
    case 'rock-moss':
      // Rock
      ctx.fillStyle = tile.type === 'rock' ? '#9E9E9E' : '#757575';
      ctx.beginPath();
      ctx.arc(px + 16, py + 20, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = tile.type === 'rock' ? '#BDBDBD' : '#9E9E9E';
      ctx.beginPath();
      ctx.arc(px + 14, py + 18, 6, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'building':
      // Building wall
      ctx.fillStyle = '#BCAAA4';
      ctx.fillRect(px, py, tileSize, tileSize);
      // Brick pattern
      ctx.strokeStyle = '#A1887F';
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 2, py + 2, 12, 8);
      ctx.strokeRect(px + 16, py + 2, 12, 8);
      ctx.strokeRect(px + 2, py + 12, 12, 8);
      ctx.strokeRect(px + 16, py + 12, 12, 8);
      break;

    case 'building-door':
      // Building wall
      ctx.fillStyle = '#BCAAA4';
      ctx.fillRect(px, py, tileSize, tileSize);
      // Door
      ctx.fillStyle = '#4E342E';
      ctx.fillRect(px + 10, py + 8, 12, 24);
      ctx.fillStyle = '#FFD700';
      ctx.beginPath();
      ctx.arc(px + 19, py + 20, 2, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'path':
    case 'path-light':
      // Path texture
      ctx.fillStyle = tile.variant % 2 === 0 ? '#C8B8A8' : '#D8C8B8';
      ctx.fillRect(px + 4, py + 4, 4, 4);
      ctx.fillRect(px + 20, py + 16, 6, 4);
      ctx.fillRect(px + 8, py + 24, 4, 4);
      break;

    case 'sand':
      // Sand texture
      ctx.fillStyle = '#FFE0B2';
      ctx.fillRect(px + 6, py + 8, 2, 2);
      ctx.fillRect(px + 18, py + 20, 2, 2);
      ctx.fillRect(px + 10, py + 26, 2, 2);
      break;

    case 'fence':
      // Fence posts
      ctx.fillStyle = '#8D6E63';
      ctx.fillRect(px + 2, py + 4, 4, 24);
      ctx.fillRect(px + 14, py + 4, 4, 24);
      ctx.fillRect(px + 26, py + 4, 4, 24);
      // Rails
      ctx.fillRect(px, py + 8, 32, 3);
      ctx.fillRect(px, py + 20, 32, 3);
      break;

    case 'bridge':
      // Bridge planks
      ctx.fillStyle = '#A1887F';
      ctx.fillRect(px, py, tileSize, tileSize);
      ctx.strokeStyle = '#8D6E63';
      ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        ctx.strokeRect(px + 2, py + i * 8 + 2, 28, 6);
      }
      break;

    case 'warp':
      // Warp point animation
      ctx.fillStyle = '#E040FB';
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.arc(px + 16, py + 16, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FF80AB';
      ctx.beginPath();
      ctx.arc(px + 16, py + 16, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      break;

    case 'mystery':
      // Mystery tile
      ctx.fillStyle = '#FF6F00';
      ctx.fillRect(px, py, tileSize, tileSize);
      ctx.fillStyle = '#FFD600';
      ctx.font = '16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('?', px + 16, py + 22);
      break;
  }

  // Draw items on tile
  if (tile.items && tile.items.length > 0) {
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✨', px + 16, py + 28);
  }

  // Fog of war overlay
  if (!tile.discovered) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(px, py, tileSize, tileSize);
  }
}

// Render player sprite
function renderPlayer(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  screenY: number,
  tileSize: number,
  facing: 'up' | 'down' | 'left' | 'right',
  moving: boolean,
): void {
  const px = screenX + tileSize / 2 - 8;
  const py = screenY + tileSize / 2 - 12;

  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 24, 6, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Body
  ctx.fillStyle = '#E53935';
  ctx.fillRect(px + 2, py + 8, 12, 12);

  // Head
  ctx.fillStyle = '#FFCC80';
  ctx.fillRect(px + 3, py, 10, 10);

  // Hat
  ctx.fillStyle = '#E53935';
  ctx.fillRect(px + 2, py - 2, 12, 4);
  ctx.fillRect(px + 1, py + 1, 14, 2);

  // Eyes based on facing
  ctx.fillStyle = '#333';
  if (facing === 'down') {
    ctx.fillRect(px + 5, py + 4, 2, 2);
    ctx.fillRect(px + 9, py + 4, 2, 2);
  } else if (facing === 'up') {
    // No eyes visible from back
  } else if (facing === 'left') {
    ctx.fillRect(px + 4, py + 4, 2, 2);
  } else {
    ctx.fillRect(px + 10, py + 4, 2, 2);
  }

  // Legs animation
  if (moving) {
    ctx.fillStyle = '#1565C0';
    ctx.fillRect(px + 3, py + 20, 4, 4);
    ctx.fillRect(px + 9, py + 22, 4, 2);
  } else {
    ctx.fillStyle = '#1565C0';
    ctx.fillRect(px + 3, py + 20, 4, 4);
    ctx.fillRect(px + 9, py + 20, 4, 4);
  }
}

export default function GameRenderer({
  gameState,
  mapConfig,
  onStateChange,
  width,
  height,
}: GameRendererProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [facing, setFacing] = useState<'up' | 'down' | 'left' | 'right'>('down');
  const [moving, setMoving] = useState(false);
  const keysRef = useRef<Set<string>>(new Set());
  const moveCooldownRef = useRef<number>(0);

  // Setup A2UI bridge
  useEffect(() => {
    const ctx: GameContext = {
      state: gameState,
      onStateChange,
    };
    setupA2UIBridge(ctx);
  }, [gameState, onStateChange]);

  // WASD Movement
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      keysRef.current.add(key);
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      keysRef.current.delete(key);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameState, onStateChange]);

  // Game loop
  useEffect(() => {
    let animFrame: number;
    let lastMove = 0;
    const moveDelay = 150; // ms between moves

    const gameLoop = (timestamp: number) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        animFrame = requestAnimationFrame(gameLoop);
        return;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        animFrame = requestAnimationFrame(gameLoop);
        return;
      }

      // Handle movement
      if (timestamp - lastMove > moveDelay) {
        let dx = 0, dy = 0;
        const keys = keysRef.current;

        if (keys.has('w') || keys.has('arrowup')) { dy = -1; setFacing('up'); }
        else if (keys.has('s') || keys.has('arrowdown')) { dy = 1; setFacing('down'); }
        else if (keys.has('a') || keys.has('arrowleft')) { dx = -1; setFacing('left'); }
        else if (keys.has('d') || keys.has('arrowright')) { dx = 1; setFacing('right'); }

        if (dx !== 0 || dy !== 0) {
          const newX = gameState.playerX + dx;
          const newY = gameState.playerY + dy;
          const tile = getTile(gameState.map, newX, newY);

          if (tile && isWalkable(tile.type)) {
            const newState = {
              ...gameState,
              playerX: newX,
              playerY: newY,
            };

            // Pick up items
            if (tile.items && tile.items.length > 0) {
              newState.items = [...gameState.items, ...tile.items];
              tile.items = [];
            }

            // Check warp
            if (tile.event === 'warp') {
              // Could trigger map transition here
            }

            onStateChange(newState);
            lastMove = timestamp;
          }
        }
      }

      // Clear canvas
      ctx.fillStyle = '#1a1a2e';
      ctx.fillRect(0, 0, width, height);

      // Calculate camera position (centered on player)
      const tileSize = mapConfig.tileScale;
      const centerX = gameState.playerX;
      const centerY = gameState.playerY;

      // Get visible tiles
      const halfW = Math.ceil(width / tileSize / 2) + 2;
      const halfH = Math.ceil(height / tileSize / 2) + 2;

      // Draw tiles
      for (let dy = -halfH; dy <= halfH; dy++) {
        for (let dx = -halfW; dx <= halfW; dx++) {
          const tileX = centerX + dx;
          const tileY = centerY + dy;
          const tile = gameState.map.get(`${tileX},${tileY}`);

          if (tile) {
            const screenX = dx * tileSize + width / 2 - tileSize / 2;
            const screenY = dy * tileSize + height / 2 - tileSize / 2;

            const palette = getPalette(mapConfig.palette);
            renderTile(ctx, screenX / tileSize, screenY / tileSize, tile, tileSize, palette, gameState.playerX, gameState.playerY);
          }
        }
      }

      // Draw player at center
      renderPlayer(ctx, width / 2 - tileSize / 2, height / 2 - tileSize / 2, tileSize, facing, moving);

      // Draw HUD
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(4, 4, 180, 50);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.strokeRect(4, 4, 180, 50);

      ctx.fillStyle = '#fff';
      ctx.font = '10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`X: ${gameState.playerX} Y: ${gameState.playerY}`, 10, 18);
      ctx.fillText(`Items: ${gameState.items.length}`, 10, 32);
      ctx.fillText(`Map: ${mapConfig.name}`, 10, 46);

      // Draw minimap
      drawMinimap(ctx, gameState, width, height, tileSize);

      animFrame = requestAnimationFrame(gameLoop);
    };

    animFrame = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animFrame);
  }, [gameState, mapConfig, onStateChange, facing, moving, width, height]);

  // Draw minimap
  const drawMinimap = useCallback(
    (ctx: CanvasRenderingContext2D, state: GameState, w: number, h: number, ts: number) => {
      const mmSize = 80;
      const mmX = w - mmSize - 8;
      const mmY = 8;

      // Background
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(mmX - 2, mmY - 2, mmSize + 4, mmSize + 4);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1;
      ctx.strokeRect(mmX - 2, mmY - 2, mmSize + 4, mmSize + 4);

      // Tiles
      const viewRadius = 20;
      for (let dy = -viewRadius; dy <= viewRadius; dy++) {
        for (let dx = -viewRadius; dx <= viewRadius; dx++) {
          const tile = state.map.get(`${state.playerX + dx},${state.playerY + dy}`);
          if (tile && tile.discovered) {
            const palette = getPalette(mapConfig.palette);
            const color = palette[tile.type] || '#333';
            const px = mmX + (dx + viewRadius) * (mmSize / (viewRadius * 2 + 1));
            const py = mmY + (dy + viewRadius) * (mmSize / (viewRadius * 2 + 1));
            ctx.fillStyle = color;
            ctx.fillRect(px, py, mmSize / (viewRadius * 2 + 1) + 1, mmSize / (viewRadius * 2 + 1) + 1);
          }
        }
      }

      // Player dot
      ctx.fillStyle = '#FF0000';
      ctx.fillRect(mmX + mmSize / 2 - 2, mmY + mmSize / 2 - 2, 4, 4);
    },
    [],
  );

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{
        imageRendering: 'pixelated',
        width: '100%',
        height: '100%',
      }}
    />
  );
}
