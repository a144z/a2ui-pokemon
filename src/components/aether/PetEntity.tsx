import React, { useEffect, useState } from "react";

interface PetEntityProps {
  x?: number;
  y?: number;
  size?: "small" | "normal" | "big";
  expression?: "neutral" | "happy" | "sad" | "sleepy" | "excited" | "hungry" | "grumpy" | "dance";
  id?: string;
  className?: string;
}

// 8x8 pixel art sprites for each expression
const pixelSprites: Record<string, (string | null)[][]> = {
  neutral: [
    [null, null, '#3B82F6', '#3B82F6', '#3B82F6', '#3B82F6', null, null],
    [null, '#3B82F6', '#60A5FA', '#60A5FA', '#60A5FA', '#60A5FA', '#3B82F6', null],
    ['#3B82F6', '#60A5FA', '#60A5FA', '#1E3A5F', '#1E3A5F', '#60A5FA', '#60A5FA', '#3B82F6'],
    ['#3B82F6', '#60A5FA', '#60A5FA', '#1E3A5F', '#1E3A5F', '#60A5FA', '#60A5FA', '#3B82F6'],
    ['#3B82F6', '#60A5FA', '#60A5FA', '#60A5FA', '#60A5FA', '#60A5FA', '#60A5FA', '#3B82F6'],
    ['#3B82F6', '#60A5FA', '#60A5FA', '#3B82F6', '#3B82F6', '#60A5FA', '#60A5FA', '#3B82F6'],
    [null, '#3B82F6', '#60A5FA', '#3B82F6', '#3B82F6', '#60A5FA', '#3B82F6', null],
    [null, null, '#3B82F6', null, null, '#3B82F6', null, null],
  ],
  happy: [
    [null, null, '#FBBF24', '#FBBF24', '#FBBF24', '#FBBF24', null, null],
    [null, '#FBBF24', '#FDE68A', '#FDE68A', '#FDE68A', '#FDE68A', '#FBBF24', null],
    ['#FBBF24', '#FDE68A', '#FDE68A', '#1E3A5F', '#1E3A5F', '#FDE68A', '#FDE68A', '#FBBF24'],
    ['#FBBF24', '#FDE68A', '#FDE68A', '#1E3A5F', '#1E3A5F', '#FDE68A', '#FDE68A', '#FBBF24'],
    ['#FBBF24', '#FDE68A', '#FDE68A', '#FDE68A', '#FDE68A', '#FDE68A', '#FDE68A', '#FBBF24'],
    ['#FBBF24', '#FDE68A', '#FDE68A', '#DC2626', '#DC2626', '#FDE68A', '#FDE68A', '#FBBF24'],
    [null, '#FBBF24', '#FDE68A', '#DC2626', '#DC2626', '#FDE68A', '#FBBF24', null],
    [null, null, '#FBBF24', null, null, '#FBBF24', null, null],
  ],
  sad: [
    [null, null, '#60A5FA', '#60A5FA', '#60A5FA', '#60A5FA', null, null],
    [null, '#60A5FA', '#93C5FD', '#93C5FD', '#93C5FD', '#93C5FD', '#60A5FA', null],
    ['#60A5FA', '#93C5FD', '#93C5FD', '#1E3A5F', '#1E3A5F', '#93C5FD', '#93C5FD', '#60A5FA'],
    ['#60A5FA', '#93C5FD', '#93C5FD', '#1E3A5F', '#1E3A5F', '#93C5FD', '#93C5FD', '#60A5FA'],
    ['#60A5FA', '#93C5FD', '#93C5FD', '#93C5FD', '#93C5FD', '#93C5FD', '#93C5FD', '#60A5FA'],
    ['#60A5FA', '#93C5FD', '#93C5FD', '#3B82F6', '#3B82F6', '#93C5FD', '#93C5FD', '#60A5FA'],
    [null, '#60A5FA', '#93C5FD', '#3B82F6', '#3B82F6', '#93C5FD', '#60A5FA', null],
    [null, null, '#60A5FA', null, null, '#60A5FA', null, null],
  ],
  sleepy: [
    [null, null, '#8B5CF6', '#8B5CF6', '#8B5CF6', '#8B5CF6', null, null],
    [null, '#8B5CF6', '#C4B5FD', '#C4B5FD', '#C4B5FD', '#C4B5FD', '#8B5CF6', null],
    ['#8B5CF6', '#C4B5FD', '#C4B5FD', '#4C1D95', '#4C1D95', '#C4B5FD', '#C4B5FD', '#8B5CF6'],
    ['#8B5CF6', '#C4B5FD', '#C4B5FD', '#4C1D95', '#4C1D95', '#C4B5FD', '#C4B5FD', '#8B5CF6'],
    ['#8B5CF6', '#C4B5FD', '#C4B5FD', '#C4B5FD', '#C4B5FD', '#C4B5FD', '#C4B5FD', '#8B5CF6'],
    ['#8B5CF6', '#C4B5FD', '#C4B5FD', '#8B5CF6', '#8B5CF6', '#C4B5FD', '#C4B5FD', '#8B5CF6'],
    [null, '#8B5CF6', '#C4B5FD', '#8B5CF6', '#8B5CF6', '#C4B5FD', '#8B5CF6', null],
    [null, null, '#8B5CF6', null, null, '#8B5CF6', null, null],
  ],
  excited: [
    [null, null, '#EC4899', '#EC4899', '#EC4899', '#EC4899', null, null],
    [null, '#EC4899', '#F9A8D4', '#F9A8D4', '#F9A8D4', '#F9A8D4', '#EC4899', null],
    ['#EC4899', '#F9A8D4', '#F9A8D4', '#831843', '#831843', '#F9A8D4', '#F9A8D4', '#EC4899'],
    ['#EC4899', '#F9A8D4', '#F9A8D4', '#831843', '#831843', '#F9A8D4', '#F9A8D4', '#EC4899'],
    ['#EC4899', '#F9A8D4', '#F9A8D4', '#F9A8D4', '#F9A8D4', '#F9A8D4', '#F9A8D4', '#EC4899'],
    ['#EC4899', '#F9A8D4', '#F9A8D4', '#BE185D', '#BE185D', '#F9A8D4', '#F9A8D4', '#EC4899'],
    [null, '#EC4899', '#F9A8D4', '#BE185D', '#BE185D', '#F9A8D4', '#EC4899', null],
    [null, null, '#EC4899', null, null, '#EC4899', null, null],
  ],
  hungry: [
    [null, null, '#F97316', '#F97316', '#F97316', '#F97316', null, null],
    [null, '#F97316', '#FDBA74', '#FDBA74', '#FDBA74', '#FDBA74', '#F97316', null],
    ['#F97316', '#FDBA74', '#FDBA74', '#1E3A5F', '#1E3A5F', '#FDBA74', '#FDBA74', '#F97316'],
    ['#F97316', '#FDBA74', '#FDBA74', '#1E3A5F', '#1E3A5F', '#FDBA74', '#FDBA74', '#F97316'],
    ['#F97316', '#FDBA74', '#FDBA74', '#FDBA74', '#FDBA74', '#FDBA74', '#FDBA74', '#F97316'],
    ['#F97316', '#FDBA74', '#FDBA74', '#EA580C', '#EA580C', '#FDBA74', '#FDBA74', '#F97316'],
    [null, '#F97316', '#FDBA74', '#EA580C', '#EA580C', '#FDBA74', '#F97316', null],
    [null, null, '#F97316', null, null, '#F97316', null, null],
  ],
  grumpy: [
    [null, null, '#78716C', '#78716C', '#78716C', '#78716C', null, null],
    [null, '#78716C', '#A8A29E', '#A8A29E', '#A8A29E', '#A8A29E', '#78716C', null],
    ['#78716C', '#A8A29E', '#A8A29E', '#292524', '#292524', '#A8A29E', '#A8A29E', '#78716C'],
    ['#78716C', '#A8A29E', '#A8A29E', '#292524', '#292524', '#A8A29E', '#A8A29E', '#78716C'],
    ['#78716C', '#A8A29E', '#A8A29E', '#A8A29E', '#A8A29E', '#A8A29E', '#A8A29E', '#78716C'],
    ['#78716C', '#A8A29E', '#A8A29E', '#57534E', '#57534E', '#A8A29E', '#A8A29E', '#78716C'],
    [null, '#78716C', '#A8A29E', '#57534E', '#57534E', '#A8A29E', '#78716C', null],
    [null, null, '#78716C', null, null, '#78716C', null, null],
  ],
  dance: [
    [null, null, '#D946EF', '#D946EF', '#D946EF', '#D946EF', null, null],
    [null, '#D946EF', '#E879F9', '#E879F9', '#E879F9', '#E879F9', '#D946EF', null],
    ['#D946EF', '#E879F9', '#E879F9', '#581C87', '#581C87', '#E879F9', '#E879F9', '#D946EF'],
    ['#D946EF', '#E879F9', '#E879F9', '#581C87', '#581C87', '#E879F9', '#E879F9', '#D946EF'],
    ['#D946EF', '#E879F9', '#E879F9', '#E879F9', '#E879F9', '#E879F9', '#E879F9', '#D946EF'],
    ['#D946EF', '#E879F9', '#E879F9', '#A21CAF', '#A21CAF', '#E879F9', '#E879F9', '#D946EF'],
    [null, '#D946EF', '#E879F9', '#A21CAF', '#A21CAF', '#E879F9', '#D946EF', null],
    [null, null, '#D946EF', null, null, '#D946EF', null, null],
  ],
};

const sizes: Record<string, { px: number; scale: number }> = {
  small: { px: 32, scale: 0.5 },
  normal: { px: 48, scale: 0.75 },
  big: { px: 64, scale: 1 },
};

export default function PetEntity({
  x = 160,
  y = 180,
  size = "big",
  expression = "neutral",
  id,
  className = "",
}: PetEntityProps) {
  const [frame, setFrame] = useState(0);
  const s = sizes[size];
  const pixelSize = s.px / 8;

  useEffect(() => {
    const interval = setInterval(() => setFrame((f) => (f + 1) % 2), 500);
    return () => clearInterval(interval);
  }, []);

  const sprite = pixelSprites[expression] || pixelSprites.neutral;
  const animClass = expression === "dance" ? "animate-pet-dance" : "animate-pet-bounce";
  const bounceOffset = frame === 0 ? 0 : -4;

  return (
    <div
      id={id}
      className={`pixel-pet ${animClass} ${className}`}
      style={{
        left: x - s.px / 2,
        top: y - s.px / 2 + bounceOffset,
        width: s.px,
        height: s.px,
        transition: "left 0.3s ease, top 0.3s ease",
        position: "absolute",
        imageRendering: "pixelated",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(8, ${pixelSize}px)`,
          gridTemplateRows: `repeat(8, ${pixelSize}px)`,
          width: s.px,
          height: s.px,
        }}
      >
        {sprite.flat().map((color, i) => (
          <div key={i} style={{ backgroundColor: color || "transparent", width: pixelSize, height: pixelSize }} />
        ))}
      </div>
      {/* Shadow */}
      <div
        style={{
          position: "absolute",
          bottom: -8,
          left: "50%",
          transform: "translateX(-50%)",
          width: s.px * 0.6,
          height: 4,
          background: "rgba(0,0,0,0.2)",
          borderRadius: "50%",
        }}
      />
    </div>
  );
}
