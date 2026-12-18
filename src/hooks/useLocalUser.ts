import { useState } from "react";
import { type NeonColor, NEON_COLOR_LIST } from "../types/board";

export interface LocalUser {
  name: string;
  color: NeonColor;
}

const STORAGE_KEY = "cyberpunk-neon-board:user";
const ADJECTIVES = ["Neon", "Chrome", "Glitch", "Synth", "Volt", "Ghost", "Pixel", "Rogue"];
const NOUNS = ["Runner", "Drifter", "Hacker", "Ronin", "Pilot", "Signal"];

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function generateUser(): LocalUser {
  return {
    name: `${pick(ADJECTIVES)}-${pick(NOUNS)}-${Math.floor(100 + Math.random() * 900)}`,
    color: pick(NEON_COLOR_LIST),
  };
}

function loadOrCreateUser(): LocalUser {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalUser>;
      if (typeof parsed.name === "string" && NEON_COLOR_LIST.includes(parsed.color as NeonColor)) {
        return { name: parsed.name, color: parsed.color as NeonColor };
      }
    }
  } catch {
    // Corrupt storage or storage disabled: fall through and generate a fresh identity.
  }
  const user = generateUser();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } catch {
    // Non-fatal: identity just won't persist across reloads.
  }
  return user;
}

/** Anonymous, persistent identity for this browser. No login required. */
export function useLocalUser(): LocalUser {
  const [user] = useState<LocalUser>(loadOrCreateUser);
  return user;
}
