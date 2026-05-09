import { useState, useEffect, useCallback, useRef } from 'react';
import { useAetherStream } from './hooks/useAetherStream';
import AetherScene from './components/aether/AetherScene';
import AetherBackground from './components/aether/AetherBackground';
import PetEntity from './components/aether/PetEntity';
import ThoughtStream from './components/aether/ThoughtStream';
import VitalHorizon from './components/aether/VitalHorizon';
import ActionSanctum from './components/aether/ActionSanctum';
import EvolutionInventory, { WisdomPortal } from './components/aether/EvolutionInventory';
import GameRenderer from './game/renderer';
import { generateMap, revealAround, MAP_PRESETS } from './game/map';
import { setupA2UIBridge, type GameContext } from './game/a2ui';
import type { GameState as GameGameState } from './game/map';
import 'nes.css/css/nes.min.css';

/* ─── Types ─────────────────────────────────────────────────────── */
type Mood = 'neutral' | 'happy' | 'sad' | 'sleepy' | 'excited' | 'hungry' | 'grumpy' | 'dance';
type Location = 'room' | 'park' | 'bedroom' | 'void' | 'golden-room';
type Tab = 'stats' | 'inventory' | 'wisdom';
type ViewMode = 'pet' | 'game';

interface PetStats {
  hunger: number;
  happiness: number;
  energy: number;
  affection: number;
}

/* ─── Constants ─────────────────────────────────────────────────── */
const THOUGHTS: Record<string, string[]> = {
  feed: ['Yummy! +20 HP', 'That hit the spot~', 'More snacks please!', 'Tasty!'],
  play: ['So fun! +15 XP', 'Catch me if you can!', 'Again again!', 'Wheee~'],
  sleep: ['Zzz... +25 EN', 'So comfy~', 'Sweet dreams...', 'Goodnight...'],
  talk: ['Tell me more!', 'I love chatting!', 'Really? Wow!', 'Hmm, interesting...'],
  hug: ["*happy noises*", 'Warm hugs~', 'Love you too!', 'Squeeze!'],
  dance: ["Let's boogie!", "Can't stop dancing!", 'Feel the rhythm~', 'Dance party!'],
  explore: ["What's over here?", 'New place!', 'So much to discover~', 'Adventure!'],
  train: ['Getting stronger!', 'I can do it!', 'One more rep!', 'Level up!'],
};

const WISDOM = [
  'Play is the highest form of learning.',
  'Every journey begins with a single spark.',
  'Love multiplies when shared.',
  'Clarity comes from patience.',
  'Even the ocean listens to the shore.',
  'Bloom where you are planted.',
  'Transformation takes time.',
  'Wisdom is the reward of curiosity.',
];

/* ─── Mood derivation ──────────────────────────────────────────── */
function deriveMood(stats: PetStats): Mood {
  if (stats.energy < 20) return 'sleepy';
  if (stats.hunger < 25) return 'hungry';
  if (stats.happiness > 80 && stats.energy > 50) return 'dance';
  if (stats.happiness > 65) return 'happy';
  if (stats.happiness < 25) return 'sad';
  if (stats.affection > 70) return 'excited';
  return 'neutral';
}

/* ─── Main App ──────────────────────────────────────────────────── */
export default function App() {
  const { sessionId, payload, isStreaming, phase, sendAction, error } = useAetherStream();
  const [viewMode, setViewMode] = useState<ViewMode>('pet');
  const [activeTab, setActiveTab] = useState<Tab>('stats');

  /* ── Pet State ──────────────────────────────────────────────── */
  const [stats, setStats] = useState<PetStats>({
    hunger: 60, happiness: 60, energy: 70, affection: 30,
  });
  const [location, setLocation] = useState<Location>('room');
  const [position, setPosition] = useState({ x: 400, y: 200 });
  const [thought, setThought] = useState('Hello! ✨');
  const [thoughtVisible, setThoughtVisible] = useState(true);
  const [isThinking, setIsThinking] = useState(false);
  const [inventory, setInventory] = useState<string[]>(['star', 'heart']);
  const [level, setLevel] = useState(1);
  const [experience, setExperience] = useState(35);
  const [insights, setInsights] = useState<string[]>(['Your pet enjoys quiet moments.']);

  /* ── Game State ─────────────────────────────────────────────── */
  const [activeMapIdx, setActiveMapIdx] = useState(0);
  const mapConfig = MAP_PRESETS[activeMapIdx];
  const [gameState, setGameState] = useState<GameGameState>(() => {
    const map = generateMap(mapConfig);
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const tile = map.get(`${mapConfig.spawnX + dx},${mapConfig.spawnY + dy}`);
        if (tile) tile.discovered = true;
      }
    }
    return {
      map, playerX: mapConfig.spawnX, playerY: mapConfig.spawnY,
      facing: 'down', moving: false, moveProgress: 0,
      events: [], items: ['star', 'heart', 'oran-berry'], encounters: 0,
    };
  });

  /* ── Game A2UI Bridge ───────────────────────────────────────── */
  useEffect(() => {
    const ctx: GameContext = { state: gameState, onStateChange: setGameState };
    setupA2UIBridge(ctx);
  }, [gameState]);

  /* ── Sync pet state from server ─────────────────────────────── */
  useEffect(() => {
    if (!payload || !payload.dataModelUpdate?.stats) return;
    const s = payload.dataModelUpdate.stats;
    setStats({ hunger: s.hunger, happiness: s.happiness, energy: s.energy, affection: s.affection });
  }, [payload]);

  /* ── Stat decay ─────────────────────────────────────────────── */
  const lastDecayRef = useRef(Date.now());
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      if (now - lastDecayRef.current < 3000) return;
      lastDecayRef.current = now;
      setStats(prev => ({
        hunger: Math.max(0, prev.hunger - 0.8), happiness: Math.max(0, prev.happiness - 0.5),
        energy: Math.max(0, prev.energy - 0.3), affection: Math.max(0, prev.affection - 0.2),
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  /* ── Idle movement ──────────────────────────────────────────── */
  const animFrameRef = useRef<number>(0);
  useEffect(() => {
    const move = () => {
      setPosition(prev => ({
        x: Math.max(60, Math.min(640, prev.x + (Math.random() - 0.5) * 3)),
        y: Math.max(80, Math.min(340, prev.y + (Math.random() - 0.5) * 2)),
      }));
      animFrameRef.current = requestAnimationFrame(() => setTimeout(move, 2000 + Math.random() * 3000));
    };
    const id = setTimeout(move, 3000);
    return () => { clearTimeout(id); cancelAnimationFrame(animFrameRef.current); };
  }, []);

  /* ── Idle thoughts ──────────────────────────────────────────── */
  useEffect(() => {
    const idleThoughts = ['...', 'What should we do?', 'Feeling good~', '*stretches*', 'Hmm~', '✨', 'Anything fun today?'];
    const interval = setInterval(() => {
      if (isThinking) return;
      setThought(idleThoughts[Math.floor(Math.random() * idleThoughts.length)]);
      setThoughtVisible(true);
    }, 8000);
    return () => clearInterval(interval);
  }, [isThinking]);

  /* ── Pet location from mood (auto, unless manual override) ─── */
  const manualLocationRef = useRef(false);
  const mood = deriveMood(stats);
  useEffect(() => {
    if (manualLocationRef.current) return;
    if (mood === 'sleepy') setLocation('bedroom');
    else if (mood === 'happy' || mood === 'dance') setLocation('park');
    else if (mood === 'sad') setLocation('void');
    else setLocation('room');
  }, [mood]);

/* ── Fog of war reveal ──────────────────────────────────────── */
  useEffect(() => {
    setGameState(prev => ({ ...prev, map: revealAround(new Map(prev.map), prev.playerX, prev.playerY, 5) }));
  }, [gameState.playerX, gameState.playerY]);

  /* ── Sync game items → pet inventory ─────────────────────────── */
  const lastGameItemCount = useRef(gameState.items.length);
  useEffect(() => {
    if (gameState.items.length > lastGameItemCount.current) {
      const newItems = gameState.items.slice(lastGameItemCount.current);
      setInventory(prev => [...prev, ...newItems]);
    }
    lastGameItemCount.current = gameState.items.length;
  }, [gameState.items]);

  /* ── Pet Action handler ─────────────────────────────────────── */
  const handleAction = useCallback((action: string) => {
    sendAction(action);
    setIsThinking(true);
    setThoughtVisible(false);
    setTimeout(() => {
      const thoughts = THOUGHTS[action] || ['Nice!'];
      setThought(thoughts[Math.floor(Math.random() * thoughts.length)]);
      setThoughtVisible(true);
      setIsThinking(false);
      setStats(prev => {
        const next = { ...prev };
        switch (action) {
          case 'feed': next.hunger = Math.min(100, prev.hunger + 20); next.happiness = Math.min(100, prev.happiness + 5); break;
          case 'play': next.happiness = Math.min(100, prev.happiness + 15); next.energy = Math.max(0, prev.energy - 10); next.hunger = Math.max(0, prev.hunger - 5); break;
          case 'sleep': next.energy = Math.min(100, prev.energy + 25); next.hunger = Math.max(0, prev.hunger - 5); break;
          case 'talk': next.affection = Math.min(100, prev.affection + 10); next.happiness = Math.min(100, prev.happiness + 5); break;
          case 'hug': next.affection = Math.min(100, prev.affection + 15); next.happiness = Math.min(100, prev.happiness + 10); break;
          case 'dance': next.happiness = Math.min(100, prev.happiness + 20); next.energy = Math.max(0, prev.energy - 8); break;
          case 'explore': next.happiness = Math.min(100, prev.happiness + 10); next.energy = Math.max(0, prev.energy - 12); break;
          case 'train': next.energy = Math.max(0, prev.energy - 15); next.happiness = Math.min(100, prev.happiness + 8); break;
        }
        return next;
      });
      setExperience(prev => {
        const next = prev + 10 + Math.floor(Math.random() * 5);
        const xpNeeded = level * 100;
        if (next >= xpNeeded) {
          setLevel(l => l + 1);
          setInventory(inv => [...inv, ['crystal', 'feather', 'potion', 'book', 'key'][Math.floor(Math.random() * 5)]]);
          setInsights(p => [WISDOM[Math.floor(Math.random() * WISDOM.length)], ...p.slice(0, 3)]);
          return next - xpNeeded;
        }
        return next;
      });
    }, 600 + Math.random() * 400);
  }, [sendAction, level]);

  /* ── XP percentage ──────────────────────────────────────────── */
  const xpPercent = Math.min(100, (experience / (level * 100)) * 100);

  /* ── Switch map ─────────────────────────────────────────────── */
  const switchMap = useCallback((idx: number) => {
    const config = MAP_PRESETS[idx];
    const map = generateMap(config);
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const tile = map.get(`${config.spawnX + dx},${config.spawnY + dy}`);
        if (tile) tile.discovered = true;
      }
    }
    setGameState({
      map, playerX: config.spawnX, playerY: config.spawnY,
      facing: 'down', moving: false, moveProgress: 0,
      events: [], items: gameState.items, encounters: 0,
    });
    setActiveMapIdx(idx);
    setThought(`Entered ${config.name}!`);
    setThoughtVisible(true);
  }, [gameState.items]);

  return (
    <div className="game-shell">
      <div className="game-boy">
        <div className="power-led" />

        {/* Screen bezel */}
        <div className="screen-bezel">
          <div className="game-screen" style={{ height: 320, minHeight: 320 }}>
            {/* ─── PET VIEW ─────────────────────────────────────────── */}
            {viewMode === 'pet' && (
              <AetherScene width="100%" height={320}>
                <AetherBackground variant={location} moodTint={mood} />
                <PetEntity x={position.x} y={position.y} size="big" expression={mood} />
                <ThoughtStream text={thought} visible={thoughtVisible} thinking={isThinking}
                  offsetX={position.x - 200} offsetY={position.y - 80} />
                <div className="scanlines" />
              </AetherScene>
            )}

            {/* ─── GAME VIEW ────────────────────────────────────────── */}
            {viewMode === 'game' && (
              <GameRenderer gameState={gameState} mapConfig={mapConfig}
                onStateChange={setGameState} width={640} height={320} />
            )}
          </div>
        </div>

        {/* View mode toggle */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
          <button type="button" className={`nes-btn ${viewMode === 'pet' ? 'is-warning' : ''}`}
            style={{ fontSize: '8px', padding: '4px 12px', flex: 1 }}
            onClick={() => setViewMode('pet')}>
            🐾 PET
          </button>
          <button type="button" className={`nes-btn ${viewMode === 'game' ? 'is-warning' : ''}`}
            style={{ fontSize: '8px', padding: '4px 12px', flex: 1 }}
            onClick={() => setViewMode('game')}>
            🗺️ GAME
          </button>
        </div>

        {/* Scene selector (pet view) */}
        {viewMode === 'pet' && (
          <div style={{ display: 'flex', gap: '4px', marginBottom: '8px', flexWrap: 'wrap' }}>
            {(['room', 'park', 'bedroom', 'void', 'golden-room'] as Location[]).map(loc => (
              <button key={loc} type="button"
                className={`nes-btn is-small ${location === loc ? 'is-warning' : ''}`}
                style={{ fontSize: '7px', padding: '3px 8px' }}
                onClick={() => { setLocation(loc); manualLocationRef.current = true; }}>
                {loc === 'room' ? '🏠 Room' : loc === 'park' ? '🌳 Park' :
                 loc === 'bedroom' ? '🛏️ Bed' : loc === 'void' ? '🌑 Void' : '✨ Golden'}
              </button>
            ))}
          </div>
        )}

        {/* HUD Bar (pet view) */}
        {viewMode === 'pet' && (
          <div className="nes-container with-title is-dark" style={{ marginBottom: '8px' }}>
            <p className="title" style={{ fontSize: '10px' }}>
              <i className="nes-icon star is-small" style={{ marginRight: '8px' }} />
              LV.{level} A2UI PET
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: '120px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '8px', color: '#aaa', marginBottom: '2px' }}>
                  <span>EXP</span><span>{Math.floor(experience)}/{level * 100}</span>
                </div>
                <progress className="nes-progress is-success" value={xpPercent} max="100" />
              </div>
              <div style={{ display: 'flex', gap: '8px', fontSize: '8px', color: '#ccc' }}>
                <span>🍎 {Math.floor(stats.hunger)}</span>
                <span>💛 {Math.floor(stats.happiness)}</span>
                <span>⚡ {Math.floor(stats.energy)}</span>
                <span>❤️ {Math.floor(stats.affection)}</span>
              </div>
              <button type="button" className="nes-btn is-primary" style={{ fontSize: '8px', padding: '4px 8px' }}
                onClick={() => setInventory([...inventory, 'star'])}>
                <i className="nes-icon trophy is-small" style={{ marginRight: '4px' }} />
                BAG
              </button>
            </div>
          </div>
        )}

        {/* Game HUD (game view) */}
        {viewMode === 'game' && (
          <div className="nes-container with-title is-dark" style={{ marginBottom: '8px' }}>
            <p className="title" style={{ fontSize: '10px' }}>
              <i className="nes-icon coin is-small" style={{ marginRight: '8px' }} />
              {mapConfig.name}
            </p>
            <div style={{ fontSize: '8px', color: '#ccc' }}>
              X: {gameState.playerX} Y: {gameState.playerY} | Map: {gameState.map.size} tiles | Items: {gameState.items.length}
            </div>
          </div>
        )}

        {/* Tab buttons (pet view) */}
        {viewMode === 'pet' && (
          <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            {(['stats', 'inventory', 'wisdom'] as Tab[]).map(tab => (
              <button key={tab} type="button"
                className={`nes-btn ${activeTab === tab ? 'is-warning' : ''}`}
                style={{ fontSize: '8px', padding: '4px 12px', flex: 1 }}
                onClick={() => setActiveTab(tab)}>
                {tab === 'stats' ? '📊 STATS' : tab === 'inventory' ? '🎒 ITEMS' : '📜 WISDOM'}
              </button>
            ))}
          </div>
        )}

        {/* Tab content (pet view) */}
        {viewMode === 'pet' && (
          <div className="pokemon-panels">
            {activeTab === 'stats' && (
              <div className="nes-container is-dark" style={{ marginBottom: '8px' }}>
                <VitalHorizon hunger={stats.hunger} happiness={stats.happiness} energy={stats.energy} affection={stats.affection} />
              </div>
            )}
            {activeTab === 'inventory' && (
              <div className="nes-container is-dark" style={{ marginBottom: '8px' }}>
                <EvolutionInventory items={inventory} />
              </div>
            )}
            {activeTab === 'wisdom' && (
              <div className="nes-container is-dark" style={{ marginBottom: '8px' }}>
                <WisdomPortal insights={insights} level={level} experience={experience} />
              </div>
            )}

            {/* Action buttons */}
            <div className="nes-container is-dark" style={{ marginBottom: '8px' }}>
              <ActionSanctum onAction={handleAction} columns={4} />
            </div>
          </div>
        )}

        {/* Game controls (game view) */}
        {viewMode === 'game' && (
          <div className="pokemon-panels">
            {/* Map selector */}
            <div className="nes-container is-dark" style={{ marginBottom: '8px' }}>
              <p style={{ fontSize: '8px', marginBottom: '8px', color: '#aaa' }}>Select Map:</p>
              <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                {MAP_PRESETS.map((map, i) => (
                  <button key={map.id} type="button"
                    className={`nes-btn ${i === activeMapIdx ? 'is-warning' : ''}`}
                    style={{ fontSize: '8px', padding: '4px 8px' }}
                    onClick={() => switchMap(i)}>
                    {map.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Game Inventory - same Pokemon-style grid */}
            <div className="nes-container is-dark" style={{ marginBottom: '8px' }}>
              <EvolutionInventory items={gameState.items} />
            </div>
          </div>
        )}

        {/* Game Boy controls */}
        <div className="gameboy-controls">
          <div className="gameboy-dpad" />
          <div className="gameboy-ab">
            <div className="gameboy-btn">B</div>
            <div className="gameboy-btn">A</div>
          </div>
        </div>

        {/* Error display */}
        {error && (
          <div className="nes-container is-error" style={{ marginTop: '8px' }}>
            <p style={{ fontSize: '8px' }}>⚠️ {error}</p>
          </div>
        )}
      </div>
    </div>
  );
}
