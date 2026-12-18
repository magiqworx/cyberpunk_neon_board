import type * as Party from "partykit/server";
import { onConnect } from "y-partykit";

/**
 * PartyKit room server. Each room (e.g. "global-neon-lobby" or a private room ID)
 * is a Yjs document synced over WebSockets and snapshot-persisted to room storage.
 */
export default class NeonBoardServer implements Party.Server {
  constructor(readonly room: Party.Room) {}

  onConnect(conn: Party.Connection) {
    return onConnect(conn, this.room, {
      persist: { mode: "snapshot" },
    });
  }
}
