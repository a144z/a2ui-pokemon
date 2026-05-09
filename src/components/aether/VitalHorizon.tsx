import React from "react";

interface VitalHorizonProps {
  hunger?: number;
  happiness?: number;
  energy?: number;
  affection?: number;
  className?: string;
}

function getHpClass(value: number): string {
  if (value > 60) return "hp-green";
  if (value > 30) return "hp-yellow";
  return "hp-red";
}

export default function VitalHorizon({
  hunger = 50,
  happiness = 50,
  energy = 50,
  affection = 50,
  className = "",
}: VitalHorizonProps) {
  const stats = [
    { label: "HUNGER", value: hunger, icon: "🍎", colorClass: getHpClass(hunger), accent: "#fbbf24" },
    { label: "HAPPINESS", value: happiness, icon: "💛", colorClass: "hp-blue", accent: "#4CAF50" },
    { label: "ENERGY", value: energy, icon: "⚡", colorClass: "hp-yellow", accent: "#2196F3" },
    { label: "AFFECTION", value: affection, icon: "❤️", colorClass: "hp-pink", accent: "#E91E63" },
  ];

  return (
    <div className={className}>
      {stats.map((stat) => {
        const pct = Math.max(0, Math.min(100, stat.value));
        return (
          <div className="stat-row" key={stat.label}>
            <span style={{ fontSize: 12, marginRight: 4 }}>{stat.icon}</span>
            <span className="stat-label">{stat.label}</span>
            <div className="stat-bar">
              <div
                className={`stat-fill ${stat.colorClass}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="stat-value" style={{ color: stat.accent }}>
              {Math.floor(pct)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
