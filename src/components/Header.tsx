import type { ConnectionStatus } from "../hooks/useYjsRoom";

const STATUS_LABELS: Record<ConnectionStatus, string> = {
  local: "Local only",
  connecting: "Connecting…",
  connected: "Multiplayer live",
  disconnected: "Reconnecting…",
};

interface HeaderProps {
  status: ConnectionStatus;
}

export function Header({ status }: HeaderProps) {
  const isLive = status === "connected";
  return (
    <header className="pointer-events-none fixed left-6 top-5 z-30 flex flex-col gap-1.5">
      <h1 className="neon-title font-mono text-lg font-bold tracking-[0.3em] text-neon-cyan">
        CYBERPUNK NEON BOARD
      </h1>
      <div className="flex items-center gap-2 font-mono text-xs text-zinc-400" role="status">
        <span
          aria-hidden
          className={`h-2.5 w-2.5 rounded-full ${
            isLive ? "bg-neon-green shadow-glow-green" : "bg-amber-400 shadow-glow-amber"
          }`}
        />
        <span>{STATUS_LABELS[status]}</span>
      </div>
    </header>
  );
}
