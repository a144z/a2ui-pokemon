import React, { useCallback } from "react";

interface ActionSanctumProps {
  actions?: string[];
  onAction?: (action: string) => void;
  columns?: number;
  className?: string;
}

const iconMap: Record<string, { icon: string; btnClass: string }> = {
  feed: { icon: "🍎", btnClass: "is-warning" },
  play: { icon: "🎾", btnClass: "is-success" },
  sleep: { icon: "🌙", btnClass: "is-primary" },
  talk: { icon: "💬", btnClass: "" },
  hug: { icon: "🤗", btnClass: "is-error" },
  dance: { icon: "💃", btnClass: "is-warning" },
  explore: { icon: "🗺️", btnClass: "is-primary" },
  train: { icon: "🏋️", btnClass: "is-error" },
};

export default function ActionSanctum({
  actions,
  onAction,
  columns = 4,
  className = "",
}: ActionSanctumProps) {
  const actionIds: string[] = actions ?? ["feed", "play", "sleep", "talk", "hug", "dance", "explore", "train"];

  const handleClick = useCallback(
    (actionId: string) => {
      if (onAction) onAction(actionId);
      const w = window as unknown as Record<string, unknown>;
      if (typeof w.__onAction === "function") {
        (w.__onAction as (action: string) => void)(actionId);
      }
    },
    [onAction]
  );

  return (
    <div
      className={`grid gap-2 ${className}`}
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {actionIds.map((id) => {
        const cfg = iconMap[id] || { icon: "✨", btnClass: "" };
        return (
          <button
            key={id}
            type="button"
            className={`nes-btn ${cfg.btnClass}`}
            onClick={() => handleClick(id)}
            style={{ fontSize: "9px", padding: "8px 4px", margin: 0 }}
          >
            <span style={{ marginRight: "4px" }}>{cfg.icon}</span>
            {id.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
}
