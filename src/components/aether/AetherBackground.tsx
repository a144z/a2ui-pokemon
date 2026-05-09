import React, { useMemo } from "react";

interface AetherBackgroundProps {
  variant?: "town" | "park" | "cave" | "ocean" | "gym" | "void" | string;
  moodTint?: string;
  className?: string;
}

export default function AetherBackground({
  variant = "town",
  moodTint = "neutral",
  className = "",
}: AetherBackgroundProps) {
  const sceneClass = useMemo(() => {
    const map: Record<string, string> = {
      town: "scene-town",
      park: "scene-park",
      cave: "scene-cave",
      ocean: "scene-ocean",
      gym: "scene-gym",
      void: "scene-void",
    };
    return map[variant] || "scene-town";
  }, [variant]);

  const moodOverlay = useMemo(() => {
    const map: Record<string, string> = {
      happy: "rgba(255, 215, 0, 0.08)",
      sad: "rgba(100, 150, 255, 0.12)",
      sleepy: "rgba(150, 100, 255, 0.15)",
      excited: "rgba(255, 100, 200, 0.1)",
      hungry: "rgba(255, 150, 50, 0.1)",
      neutral: "transparent",
      grumpy: "rgba(150, 100, 50, 0.1)",
      dance: "rgba(255, 50, 200, 0.1)",
    };
    return map[moodTint] || "transparent";
  }, [moodTint]);

  const hasClouds = variant === "park" || variant === "town" || variant === "ocean";
  const hasStars = variant === "void" || variant === "cave";
  const hasTrees = variant === "park" || variant === "town";
  const hasWaves = variant === "ocean";

  // Pixel clouds
  const clouds = useMemo(() =>
    Array.from({ length: 3 }, (_, i) => ({
      top: `${20 + i * 35}px`,
      delay: `${-i * 8}s`,
      left: `${10 + i * 30}%`,
    })), []);

  // Pixel stars
  const stars = useMemo(() =>
    Array.from({ length: 15 }, (_, i) => ({
      left: `${(i * 41 + 7) % 90}%`,
      top: `${(i * 29 + 3) % 50}%`,
      delay: `${(i * 0.4) % 3}s`,
      size: i % 3 === 0 ? 8 : 4,
    })), []);

  // Pixel trees
  const trees = useMemo(() =>
    Array.from({ length: 3 }, (_, i) => ({
      left: `${15 + i * 30}%`,
      delay: `${i * 2}s`,
    })), []);

  return (
    <div className={`scene ${sceneClass} ${className}`} style={{ transition: "opacity 0.5s ease" }}>
      {/* Mood overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: moodOverlay,
          transition: "background-color 1s ease",
          pointerEvents: "none",
        }}
      />

      {/* Clouds */}
      {hasClouds && clouds.map((c, i) => (
        <div
          key={`cloud-${i}`}
          className="pixel-cloud"
          style={{ top: c.top, animationDelay: c.delay, left: c.left }}
        />
      ))}

      {/* Stars */}
      {hasStars && stars.map((s, i) => (
        <div
          key={`star-${i}`}
          className="pixel-star"
          style={{
            left: s.left,
            top: s.top,
            animationDelay: s.delay,
            width: s.size,
            height: s.size,
          }}
        />
      ))}

      {/* Trees */}
      {hasTrees && trees.map((t, i) => (
        <div
          key={`tree-${i}`}
          className="pixel-tree"
          style={{ left: t.left }}
        />
      ))}

      {/* Ocean waves */}
      {hasWaves && (
        <>
          <div style={{
            position: "absolute",
            bottom: "35%",
            left: 0,
            right: 0,
            height: 4,
            background: "rgba(255,255,255,0.15)",
            animation: "wave-drift 3s ease-in-out infinite",
          }} />
          <div style={{
            position: "absolute",
            bottom: "33%",
            left: 0,
            right: 0,
            height: 4,
            background: "rgba(255,255,255,0.1)",
            animation: "wave-drift 3s ease-in-out 0.5s infinite",
          }} />
        </>
      )}

      {/* Sun/Moon */}
      {(variant === "town" || variant === "park") && (
        <div style={{
          position: "absolute",
          top: 20,
          right: 40,
          width: 32,
          height: 32,
          background: "#FFD700",
          boxShadow: "8px 0 0 #FFD700, -8px 0 0 #FFD700, 0 -8px 0 #FFD700, 0 8px 0 #FFD700",
        }} />
      )}

      {variant === "void" && (
        <div style={{
          position: "absolute",
          top: 20,
          right: 40,
          width: 24,
          height: 24,
          background: "#E8E8E8",
          borderRadius: "50%",
          boxShadow: "4px 0 0 #E8E8E8, -4px 0 0 #E8E8E8, 0 -4px 0 #E8E8E8, 0 4px 0 #E8E8E8",
        }} />
      )}

      {/* Cave crystals */}
      {variant === "cave" && (
        <>
          <div style={{
            position: "absolute",
            bottom: "20%",
            left: "15%",
            width: 8,
            height: 24,
            background: "#4FC3F7",
            boxShadow: "0 0 8px #4FC3F7, 0 0 16px #4FC3F7",
          }} />
          <div style={{
            position: "absolute",
            bottom: "25%",
            right: "20%",
            width: 8,
            height: 32,
            background: "#CE93D8",
            boxShadow: "0 0 8px #CE93D8, 0 0 16px #CE93D8",
          }} />
        </>
      )}
    </div>
  );
}
