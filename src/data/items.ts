// Pokemon-style Item Database for A2UI Pet

export interface PokemonItem {
  id: string;
  name: string;
  emoji: string;
  category: 'equip' | 'berry' | 'key' | 'medicine' | 'tm' | 'treasure';
  description: string;
  effect?: { stat?: string; value?: number; action?: string };
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary';
}

export const ITEM_DATABASE: PokemonItem[] = [
  // Equipment
  { id: 'glasses', name: 'Cool Shades', emoji: '🕶️', category: 'equip', description: 'Makes your pet look 10x cooler. +5 style.', effect: { stat: 'affection', value: 5 }, rarity: 'uncommon' },
  { id: 'crown', name: 'Gold Crown', emoji: '👑', category: 'equip', description: 'A crown fit for royalty. +10 all stats.', effect: { stat: 'all', value: 10 }, rarity: 'legendary' },
  { id: 'hat', name: 'Red Cap', emoji: '🧢', category: 'equip', description: 'A trainers iconic cap. +3 energy.', effect: { stat: 'energy', value: 3 }, rarity: 'common' },
  { id: 'bow', name: 'Silk Bow', emoji: '🎀', category: 'equip', description: 'A pretty bow. +5 happiness.', effect: { stat: 'happiness', value: 5 }, rarity: 'common' },
  { id: 'scarf', name: 'Warm Scarf', emoji: '🧣', category: 'equip', description: 'Keeps your pet cozy. +5 energy.', effect: { stat: 'energy', value: 5 }, rarity: 'uncommon' },
  { id: 'boots', name: 'Running Shoes', emoji: '👟', category: 'equip', description: 'Speed up exploration. +5 happiness.', effect: { stat: 'happiness', value: 5 }, rarity: 'common' },
  { id: 'ring', name: 'Lucky Ring', emoji: '💍', category: 'equip', description: 'Boosts all luck. +10 XP gain.', rarity: 'rare' },
  { id: 'pendant', name: 'Mystic Pendant', emoji: '📿', category: 'equip', description: 'Ancient jewelry with power. +8 affection.', effect: { stat: 'affection', value: 8 }, rarity: 'rare' },
  { id: 'wings', name: 'Fairy Wings', emoji: '🧚', category: 'equip', description: 'Magical wings for flying. +15 happiness.', effect: { stat: 'happiness', value: 15 }, rarity: 'legendary' },
  { id: 'mask', name: 'Oni Mask', emoji: '👹', category: 'equip', description: 'A fierce protective mask. +10 energy.', effect: { stat: 'energy', value: 10 }, rarity: 'rare' },

  // Berries
  { id: 'oran-berry', name: 'Oran Berry', emoji: '🫐', category: 'berry', description: 'Restores 20 hunger. The basic berry.', effect: { stat: 'hunger', value: 20 }, rarity: 'common' },
  { id: 'sitrus-berry', name: 'Sitrus Berry', emoji: '🍊', category: 'berry', description: 'Restores 15 energy. Sweet and tangy.', effect: { stat: 'energy', value: 15 }, rarity: 'common' },
  { id: 'pecha-berry', name: 'Pecha Berry', emoji: '🍑', category: 'berry', description: 'Cures sadness. +10 happiness.', effect: { stat: 'happiness', value: 10 }, rarity: 'common' },
  { id: 'lum-berry', name: 'Lum Berry', emoji: '✨', category: 'berry', description: 'Mystical berry. +10 all stats.', effect: { stat: 'all', value: 10 }, rarity: 'rare' },
  { id: 'golden-berry', name: 'Gold Berry', emoji: '🌟', category: 'berry', description: 'Rare golden berry. +25 hunger, +10 happiness.', effect: { stat: 'hunger', value: 25 }, rarity: 'legendary' },

  // Medicine
  { id: 'potion', name: 'Heal Potion', emoji: '🧪', category: 'medicine', description: 'Basic healing potion. +15 all stats.', effect: { stat: 'all', value: 15 }, rarity: 'common' },
  { id: 'elixir', name: 'Super Elixir', emoji: '⚗️', category: 'medicine', description: 'Powerful tonic. +30 energy.', effect: { stat: 'energy', value: 30 }, rarity: 'rare' },
  { id: 'revive', name: 'Revive Candy', emoji: '🍬', category: 'medicine', description: 'Sweet energy candy. +25 energy.', effect: { stat: 'energy', value: 25 }, rarity: 'uncommon' },
  { id: 'antidote', name: 'Antidote', emoji: '💊', category: 'medicine', description: 'Cures any ailment. +5 happiness.', effect: { stat: 'happiness', value: 5 }, rarity: 'common' },

  // Key Items
  { id: 'map', name: 'Town Map', emoji: '🗺️', category: 'key', description: 'Shows all locations. Enables travel.', rarity: 'common' },
  { id: 'key', name: 'Mystic Key', emoji: '🔑', category: 'key', description: 'Opens secret areas.', rarity: 'rare' },
  { id: 'crystal', name: 'Evolution Crystal', emoji: '💎', category: 'key', description: 'A crystal of pure energy.', rarity: 'legendary' },
  { id: 'egg', name: 'Mystery Egg', emoji: '🥚', category: 'key', description: 'What could be inside?', rarity: 'legendary' },
  { id: 'book', name: 'Ancient Tome', emoji: '📖', category: 'key', description: 'Contains lost wisdom. +1 wisdom.', rarity: 'rare' },
  { id: 'feather', name: 'Rainbow Feather', emoji: '🪶', category: 'key', description: 'From a legendary bird.', rarity: 'legendary' },

  // TMs (Training Machines)
  { id: 'tm-dance', name: 'TM: Dance', emoji: '💃', category: 'tm', description: 'Teaches the dance move!', rarity: 'uncommon' },
  { id: 'tm-train', name: 'TM: Power', emoji: '💪', category: 'tm', description: 'Teaches power training!', rarity: 'uncommon' },
  { id: 'tm-explore', name: 'TM: Explore', emoji: '🔭', category: 'tm', description: 'Teaches advanced exploration!', rarity: 'rare' },

  // Treasure
  { id: 'star', name: 'Star Fragment', emoji: '⭐', category: 'treasure', description: 'A piece of a fallen star.', rarity: 'rare' },
  { id: 'heart', name: 'Heart Scale', emoji: '❤️', category: 'treasure', description: 'A scale from a loving creature.', rarity: 'uncommon' },
  { id: 'shell', name: 'Mystic Shell', emoji: '🐚', category: 'treasure', description: 'Hear the ocean inside.', rarity: 'common' },
  { id: 'flower', name: 'Eternal Flower', emoji: '🌸', category: 'treasure', description: 'Never wilts. Pure beauty.', rarity: 'uncommon' },
  { id: 'cookie', name: 'Star Cookie', emoji: '🍪', category: 'treasure', description: 'A cookie shaped like a star. +5 hunger.', effect: { stat: 'hunger', value: 5 }, rarity: 'common' },
  { id: 'toy-ball', name: 'Toy Ball', emoji: '🎾', category: 'treasure', description: 'A fun toy. +10 happiness.', effect: { stat: 'happiness', value: 10 }, rarity: 'common' },
  { id: 'nugget', name: 'Nugget', emoji: '🟡', category: 'treasure', description: 'Pure gold nugget. Very valuable.', rarity: 'rare' },
];

export const CATEGORY_LABELS: Record<string, string> = {
  equip: '🎒 Equipment',
  berry: '🍒 Berries',
  key: '🗝️ Key Items',
  medicine: '💊 Medicine',
  tm: '📀 TMs',
  treasure: '💎 Treasures',
};

export const RARITY_COLORS: Record<string, string> = {
  common: '#888',
  uncommon: '#4CAF50',
  rare: '#2196F3',
  legendary: '#FFD700',
};

export function getItem(id: string): PokemonItem | undefined {
  return ITEM_DATABASE.find(item => item.id === id);
}

export function getItemsByCategory(items: string[], category: string): string[] {
  return items.filter(id => {
    const item = getItem(id);
    return item && item.category === category;
  });
}
