import { useEffect, useState } from "react";
import * as Y from "yjs";
import { Awareness } from "y-protocols/awareness";
import { IndexeddbPersistence } from "y-indexeddb";
import YPartyKitProvider from "y-partykit/provider";

export type ConnectionStatus = "local" | "connecting" | "connected" | "disconnected";

export interface RoomSession {
  roomId: string;
  doc: Y.Doc;
  awareness: Awareness;
  status: ConnectionStatus;
}

const PARTYKIT_HOST = import.meta.env.VITE_PARTYKIT_HOST?.trim() ?? "";

/**
 * Owns the Yjs document for a room.
 * - Always persists locally to IndexedDB (local-first).
 * - Syncs via PartyKit when VITE_PARTYKIT_HOST is set; otherwise runs local-only.
 */
export function useYjsRoom(roomId: string): RoomSession | null {
  const [session, setSession] = useState<RoomSession | null>(null);

  useEffect(() => {
    const doc = new Y.Doc();
    const awareness = new Awareness(doc);
    const localStore = new IndexeddbPersistence(`cyberpunk-neon-board:${roomId}`, doc);
    let provider: YPartyKitProvider | null = null;
    let active = true;

    setSession({
      roomId,
      doc,
      awareness,
      status: PARTYKIT_HOST ? "connecting" : "local",
    });

    if (PARTYKIT_HOST) {
      provider = new YPartyKitProvider(PARTYKIT_HOST, roomId, doc, {
        connect: true,
        awareness,
      });
      provider.on("status", ({ status }: { status: "connected" | "connecting" | "disconnected" }) => {
        if (!active) return;
        setSession((prev) => (prev && prev.doc === doc ? { ...prev, status } : prev));
      });
    }

    return () => {
      active = false;
      provider?.destroy();
      localStore.destroy();
      awareness.destroy();
      doc.destroy();
    };
  }, [roomId]);

  // Never expose a session belonging to a previous room while the new one initializes.
  return session && session.roomId === roomId ? session : null;
}
