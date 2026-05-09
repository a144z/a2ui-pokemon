import React, { useState, useMemo } from "react";
import { ITEM_DATABASE, CATEGORY_LABELS, RARITY_COLORS, getItem, PokemonItem } from "../../data/items";

interface EvolutionInventoryProps {
  items?: string[];
  onUse?: (itemId: string) => void;
  className?: string;
}

interface WisdomPortalProps {
  insights?: string[];
  level?: number;
  experience?: number;
  className?: string;
}

/* ─── Pokemon Inventory ─── */
export function EvolutionInventory({
  items = [],
  onUse,
  className = "",
}: EvolutionInventoryProps) {
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [equipped, setEquipped] = useState<Set<string>>(new Set());

  const categories = useMemo(() => {
    const cats = new Set<string>();
    items.forEach(id => {
      const item = getItem(id);
      if (item) cats.add(item.category);
    });
    return ["all", ...Array.from(cats)];
  }, [items]);

  const filteredItems = useMemo(() => {
    if (activeCategory === "all") return items;
    return items.filter(id => {
      const item = getItem(id);
      return item?.category === activeCategory;
    });
  }, [items, activeCategory]);

  const selectedItemData: PokemonItem | null = selectedItem ? getItem(selectedItem) || null : null;

  const handleEquip = (e: React.MouseEvent, itemId: string) => {
    e.stopPropagation();
    setEquipped(prev => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        const item = getItem(itemId);
        if (item?.category === "equip") {
          next.add(itemId);
        }
      }
      return next;
    });
  };

  const handleUse = (e: React.MouseEvent, itemId: string) => {
    e.stopPropagation();
    onUse?.(itemId);
  };

  const itemCards = filteredItems.map((itemId, index) => {
    const item = getItem(itemId);
    if (!item) return null;
    const isEquipped = equipped.has(itemId);
    const isSelected = selectedItem === itemId;
    const rarityColor = RARITY_COLORS[item.rarity] || "#888";

    return (
      <div
        key={`${itemId}-${index}`}
        className={`pokemon-item-slot ${isSelected ? "selected" : ""} ${isEquipped ? "equipped" : ""}`}
        onClick={() => setSelectedItem(selectedItem === itemId ? null : itemId)}
        style={{ borderLeftColor: rarityColor, borderLeftWidth: 3, borderLeftStyle: "solid" }}
      >
        <span>{item.emoji}</span>
        <span className="pokemon-item-label" style={{ fontSize: 5 }}>{item.name.split(" ")[0]}</span>
        {item.effect && (
          <span style={{
            position: "absolute",
            bottom: 2,
            right: 2,
            fontSize: 6,
            color: "#4CAF50",
            fontFamily: "'Press Start 2P', cursive"
          }}>
            +{item.effect.value}
          </span>
        )}
      </div>
    );
  });

  return (
    <div className={className} style={{ fontFamily: "'Press Start 2P', cursive" }}>
      {/* Category tabs */}
      <div className="pokemon-tabs" style={{ marginBottom: 0 }}>
        {categories.map(cat => (
          <button
            key={cat}
            type="button"
            className={`pokemon-tab ${activeCategory === cat ? "active" : ""}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat === "all" ? "ALL" : (CATEGORY_LABELS[cat] || cat).split(" ")[0]}
          </button>
        ))}
      </div>

      {/* Item count */}
      <div style={{
        padding: "4px 8px",
        fontSize: 8,
        color: "#888",
        background: "#f8f8f8",
        borderBottom: "2px solid #404040",
        display: "flex",
        justifyContent: "space-between"
      }}>
        <span>BAG</span>
        <span>{filteredItems.length} items</span>
      </div>

      {/* Item grid */}
      <div className="pokemon-item-grid" style={{ maxHeight: "200px", overflowY: "auto" }}>
        {itemCards}
        {filteredItems.length === 0 && (
          <div style={{
            gridColumn: "1 / -1",
            padding: "20px",
            textAlign: "center",
            color: "#888",
            fontSize: 9
          }}>
            No items here...
          </div>
        )}
      </div>

      {/* Selected item detail */}
      {selectedItemData && (
        <div className="pokemon-menu" style={{ marginTop: 4 }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
            <div style={{
              width: 48,
              height: 48,
              background: "#f0f0f0",
              border: "2px solid #404040",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 28,
              flexShrink: 0
            }}>
              {selectedItemData.emoji}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 10, color: "#333", marginBottom: 4 }}>
                {selectedItemData.name}
              </div>
              <div style={{
                fontSize: 6,
                color: RARITY_COLORS[selectedItemData.rarity],
                marginBottom: 4,
                textTransform: "uppercase"
              }}>
                {selectedItemData.rarity} ★
              </div>
              <div style={{ fontSize: 8, color: "#666", lineHeight: 1.8 }}>
                {selectedItemData.description}
              </div>
              {selectedItemData.effect && (
                <div style={{ fontSize: 7, color: "#4CAF50", marginTop: 4 }}>
                  Effect: +{selectedItemData.effect.value} {selectedItemData.effect.stat}
                </div>
              )}
            </div>
          </div>

          {/* Action buttons */}
          <div style={{ display: "flex", gap: 4, marginTop: 8 }}>
            {selectedItemData.category === "equip" && (
              <button
                type="button"
                className="nes-btn"
                style={{ fontSize: 8, padding: "4px 12px", flex: 1 }}
                onClick={(e) => handleEquip(e, selectedItem!)}
              >
                {equipped.has(selectedItem!) ? "UNEQUIP" : "EQUIP"}
              </button>
            )}
            {(selectedItemData.effect || selectedItemData.category === "berry" || selectedItemData.category === "medicine") && (
              <button
                type="button"
                className="nes-btn is-success"
                style={{ fontSize: 8, padding: "4px 12px", flex: 1 }}
                onClick={(e) => handleUse(e, selectedItem!)}
              >
                USE
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Wisdom Portal ─── */
export function WisdomPortal({
  insights = [],
  level = 1,
  experience = 0,
  className = "",
}: WisdomPortalProps) {
  return (
    <div className={className} style={{ fontFamily: "'Press Start 2P', cursive" }}>
      <div className="xp-section" style={{ background: "none", padding: 0, border: "none", marginBottom: 8 }}>
        <div className="level-badge">LV.{level}</div>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 7, color: "#888", marginBottom: 2 }}>
            <span>EXP</span>
            <span>{Math.floor(experience)}/{level * 100}</span>
          </div>
          <progress
            className="nes-progress is-warning"
            value={Math.min(100, (experience / (level * 100)) * 100)}
            max="100"
            style={{ height: "10px" }}
          />
        </div>
      </div>

      <div className="pokemon-menu">
        <div className="pokemon-menu-title">📜 WISDOM</div>
        {insights.length === 0 ? (
          <p style={{ fontSize: 8, color: "#666", lineHeight: 2 }}>
            No wisdom yet. Play and explore to gain wisdom!
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {insights.map((insight, i) => (
              <div
                key={i}
                className="menu-item"
                style={{ fontSize: 7, color: "#666", lineHeight: 2, borderLeft: "2px solid #FFD700", paddingLeft: 8, margin: 0 }}
              >
                {insight}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default EvolutionInventory;
