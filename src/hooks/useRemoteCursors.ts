import { useCallback, useEffect, useRef, useState } from "react";
import type { Awareness } from "y-protocols/awareness";
import type { LocalUser } from "./useLocalUser";

export interface RemoteCursor {
  clientId: number;
  name: string;
  color: string;
  x: number;
  y: number;
}

const PUBLISH_INTERVAL_MS = 40;

/**
 * Publishes the local cursor and tracks other users' cursors via Yjs Awareness.
 * Local-only mode still works; there are simply no remote peers.
 */
export function useRemoteCursors(awareness: Awareness | null, user: LocalUser) {
  const [cursors, setCursors] = useState<RemoteCursor[]>([]);
  const lastSentRef = useRef(0);
  const pendingRef = useRef<{ x: number; y: number } | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!awareness) return;
    awareness.setLocalStateField("user", { name: user.name, color: user.color });

    const refresh = () => {
      const list: RemoteCursor[] = [];
      awareness.getStates().forEach((state, clientId) => {
        if (clientId === awareness.clientID) return;
        const cursor = state.cursor as { x: number; y: number } | null | undefined;
        const who = state.user as { name: string; color: string } | undefined;
        if (!cursor || !who) return;
        list.push({ clientId, name: who.name, color: who.color, x: cursor.x, y: cursor.y });
      });
      setCursors(list);
    };

    awareness.on("change", refresh);
    refresh();
    return () => {
      awareness.off("change", refresh);
    };
  }, [awareness, user]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = null;
    };
  }, [awareness]);

  const publishCursor = useCallback(
    (x: number, y: number) => {
      if (!awareness) return;
      pendingRef.current = { x, y };
      if (timerRef.current !== null) return;
      const wait = Math.max(0, PUBLISH_INTERVAL_MS - (performance.now() - lastSentRef.current));
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        const next = pendingRef.current;
        if (!next) return;
        pendingRef.current = null;
        lastSentRef.current = performance.now();
        awareness.setLocalStateField("cursor", next);
      }, wait);
    },
    [awareness],
  );

  const clearCursor = useCallback(() => {
    pendingRef.current = null;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    awareness?.setLocalStateField("cursor", null);
  }, [awareness]);

  return { cursors, publishCursor, clearCursor };
}
