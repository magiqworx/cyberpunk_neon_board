import type { RemoteCursor } from "../hooks/useRemoteCursors";

interface RemoteCursorsProps {
  cursors: RemoteCursor[];
}

/** Colored pointers with name tags for other users in the same room. */
export function RemoteCursors({ cursors }: RemoteCursorsProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden" aria-hidden>
      {cursors.map((cursor) => (
        <div
          key={cursor.clientId}
          className="absolute left-0 top-0 transition-transform duration-75 ease-linear"
          style={{ transform: `translate(${cursor.x}px, ${cursor.y}px)` }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            style={{ filter: `drop-shadow(0 0 4px ${cursor.color})` }}
          >
            <path d="M1 1 L1 13 L4.5 10 L7 15 L9 14 L6.5 9 L11 9 Z" fill={cursor.color} />
          </svg>
          <span
            className="ml-3 -mt-1 inline-block whitespace-nowrap rounded px-1.5 py-0.5 font-mono text-[11px] text-black"
            style={{ backgroundColor: cursor.color, boxShadow: `0 0 8px ${cursor.color}` }}
          >
            {cursor.name}
          </span>
        </div>
      ))}
    </div>
  );
}
