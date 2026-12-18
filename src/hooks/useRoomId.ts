import { useCallback, useEffect, useState } from "react";

/** Public room used when the URL has no `room` query parameter. */
export const PUBLIC_ROOM_ID = "global-neon-lobby";

const ROOM_PARAM = "room";
const MAX_ROOM_LENGTH = 64;

function sanitizeRoomId(raw: string | null): string | null {
  const cleaned = (raw ?? "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, MAX_ROOM_LENGTH);
  return cleaned.length > 0 ? cleaned : null;
}

function readRoomFromUrl(): string {
  return sanitizeRoomId(new URLSearchParams(window.location.search).get(ROOM_PARAM)) ?? PUBLIC_ROOM_ID;
}

/** Cryptographically random, URL-safe private room ID. */
function generatePrivateRoomId(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  const token = Array.from(bytes, (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 12);
  return `private-${token}`;
}

/**
 * Room routing via the `?room=` query parameter.
 * `/` resolves to the public "global-neon-lobby" room.
 */
export function useRoomId() {
  const [roomId, setRoomId] = useState<string>(readRoomFromUrl);

  useEffect(() => {
    const onPopState = () => setRoomId(readRoomFromUrl());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const createPrivateRoom = useCallback(() => {
    const id = generatePrivateRoomId();
    const url = new URL(window.location.href);
    url.searchParams.set(ROOM_PARAM, id);
    window.history.pushState(null, "", url.toString());
    setRoomId(id);
    return id;
  }, []);

  return { roomId, createPrivateRoom };
}
