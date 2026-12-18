/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** PartyKit host for multiplayer sync. Unset = local-only mode. */
  readonly VITE_PARTYKIT_HOST?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
