import React, { useMemo } from "react";

interface MoodOrbProps {
  mood?: "happy" | "sad" | "sleepy" | "excited" | "hungry" | "neutral" | "grumpy" | "dance";
  size?: number;
  className?: string;
}

const orbStyles: Record<string, { color: string; label: string; emoji: string }> = {
  happy: { color: "#FBBF24", label: "Joyful", emoji: "✦" },
  sad: { color: "#60A5FA", label: "Melancholy", emoji: "◇" },
  sleepy: { color: "#A78BFA", label: "Dreamy", emoji: "☽" },
  excited: { color: "#F472B6", label: "Thrilled", emoji: "✧" },
  hungry: { color: "#FB923C", label: "Peckish", emoji: "○" },
  neutral: { color: "#94A3B8", label: "Calm", emoji: "·" },
  grumpy: { color: "#78716C", label: "Restless", emoji: "△" },
  dance: { color: "#D946EF", label: "Grooving", emoji: "❋" },
};

export default function MoodOrb({
  mood = "neutral",
  size = 32,
  className = "",
}: MoodOrbProps) {
  const style = useMemo(() => orbStyles[mood] || orbStyles.neutral, [mood]);
  const px = size / 8;

  return (
    <div className={className} style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
      {/* 8x8 pixel orb */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(8, ${px}px)`,
          gridTemplateRows: `repeat(8, ${px}px)`,
          width: size,
          height: size,
        }}
      >
        {Array.from({ length: 64 }).map((_, i) => {
          const col = i % 8;
          const row = Math.floor(i / 8);
          const cx = 3.5, cy = 3.5;
          const dist = Math.sqrt((col - cx) ** 2 + (row - cy) ** 2);
          const filled = dist <= 3.5;
          return (
            <div
              key={i}
              style={{
                backgroundColor: filled ? style.color : "transparent",
                width: px,
                height: px,
                opacity: filled ? (dist <= 1.5 ? 1 : dist <= 2.5 ? 0.8 : 0.6) : 0,
              }}
            />
          );
        })}
      </div>
      <span style={{ fontSize: "8px", color: style.color, fontFamily: "'Press Start 2P', cursive" }}>
        {style.label}
      </span>
    </div>
  );
}
