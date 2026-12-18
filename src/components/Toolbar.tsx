import type { ReactNode } from "react";
import {
  NEON_COLOR_LIST,
  type NeonColor,
  STROKE_WIDTHS,
  type Tool,
} from "../types/board";

interface ToolbarProps {
  tool: Tool;
  onToolChange: (tool: Tool) => void;
  color: NeonColor;
  onColorChange: (color: NeonColor) => void;
  strokeWidth: number;
  onStrokeWidthChange: (width: number) => void;
  canUndo: boolean;
  onUndo: () => void;
  onNewPrivateRoom: () => void;
  onShareLink: () => void;
}

const TOOLS: { id: Tool; label: string }[] = [
  { id: "pen", label: "Pen" },
  { id: "sticky", label: "Sticky" },
  { id: "select", label: "Select" },
  { id: "eraser", label: "Eraser" },
];

const STROKE_OPTIONS = Object.entries(STROKE_WIDTHS) as [keyof typeof STROKE_WIDTHS, number][];

export function Toolbar(props: ToolbarProps) {
  const {
    tool,
    onToolChange,
    color,
    onColorChange,
    strokeWidth,
    onStrokeWidthChange,
    canUndo,
    onUndo,
    onNewPrivateRoom,
    onShareLink,
  } = props;

  return (
    <nav
      aria-label="Board tools"
      className="fixed bottom-6 left-1/2 z-30 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-wrap items-center justify-center gap-1 rounded-2xl border border-white/10 bg-zinc-900/60 px-3 py-2 shadow-[0_0_30px_rgba(0,243,255,0.12)] backdrop-blur-md"
    >
      {TOOLS.map(({ id, label }) => (
        <Chip key={id} active={tool === id} onClick={() => onToolChange(id)} label={label}>
          {label}
        </Chip>
      ))}

      <Divider />

      <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Neon color">
        {NEON_COLOR_LIST.map((swatch) => {
          const active = swatch === color;
          return (
            <button
              key={swatch}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={`Color ${swatch}`}
              onClick={() => onColorChange(swatch)}
              className="h-6 w-6 rounded-full transition-transform hover:scale-110"
              style={{
                backgroundColor: swatch,
                boxShadow: active
                  ? `0 0 0 2px #09090b, 0 0 0 4px ${swatch}, 0 0 12px ${swatch}`
                  : `0 0 6px ${swatch}66`,
              }}
            />
          );
        })}
      </div>

      <Divider />

      <div className="flex items-center gap-1" role="radiogroup" aria-label="Stroke width">
        {STROKE_OPTIONS.map(([name, width]) => {
          const active = width === strokeWidth;
          return (
            <button
              key={name}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={`${name} stroke`}
              title={`${name} stroke`}
              onClick={() => onStrokeWidthChange(width)}
              className={`flex h-8 w-9 items-center justify-center rounded-lg border ${
                active ? "border-neon-cyan bg-white/5 shadow-glow-cyan" : "border-transparent hover:bg-white/5"
              }`}
            >
              <span
                className="block w-5 rounded-full bg-zinc-200"
                style={{ height: Math.max(2, width / 1.5) }}
              />
            </button>
          );
        })}
      </div>

      <Divider />

      <Chip onClick={onUndo} disabled={!canUndo} label="Undo (Ctrl/Cmd+Z)">
        Undo
      </Chip>
      <Chip onClick={onNewPrivateRoom} label="New Private Room">
        New Private Room
      </Chip>
      <Chip onClick={onShareLink} label="Copy share link">
        Share Link
      </Chip>
    </nav>
  );
}

interface ChipProps {
  label: string;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  children: ReactNode;
}

function Chip({ label, onClick, active = false, disabled = false, children }: ChipProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`rounded-lg border px-3 py-1.5 font-mono text-xs uppercase tracking-wider transition disabled:cursor-not-allowed disabled:opacity-40 ${
        active
          ? "border-neon-cyan text-neon-cyan shadow-glow-cyan"
          : "border-transparent text-zinc-300 hover:border-white/15 hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <div className="mx-1 h-6 w-px bg-white/10" aria-hidden />;
}
