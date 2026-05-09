import React, { useEffect, useState } from "react";

interface ThoughtStreamProps {
  text?: string;
  visible?: boolean;
  thinking?: boolean;
  offsetX?: number;
  offsetY?: number;
  className?: string;
}

export default function ThoughtStream({
  text = "...",
  visible = true,
  thinking = false,
  offsetX = 0,
  offsetY = -30,
  className = "",
}: ThoughtStreamProps) {
  const [typedText, setTypedText] = useState("");
  const [dots, setDots] = useState(0);

  // Typewriter effect
  useEffect(() => {
    setTypedText("");
    setDots(0);
    let i = 0;
    const interval = setInterval(() => {
      if (i <= text.length) {
        setTypedText(text.slice(0, i));
        i++;
      } else {
        clearInterval(interval);
      }
    }, 40);
    return () => clearInterval(interval);
  }, [text]);

  // Thinking dots
  useEffect(() => {
    if (thinking) {
      const interval = setInterval(() => {
        setDots((d) => (d + 1) % 4);
      }, 400);
      return () => clearInterval(interval);
    }
  }, [thinking]);

  if (!visible) return null;

  return (
    <div
      className={`pokemon-dialog ${className}`}
      style={{
        transform: `translate(${offsetX}px, ${offsetY}px)`,
      }}
    >
      <div className="nes-dialog is-dark">
        <p style={{ fontSize: "9px", lineHeight: "2", margin: 0, fontFamily: "'Press Start 2P', cursive" }}>
          {thinking ? (
            <span>Thinking{".".repeat(dots)}</span>
          ) : (
            <span>{typedText}</span>
          )}
        </p>
      </div>
    </div>
  );
}
