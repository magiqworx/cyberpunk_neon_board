import { routePartykitRequest } from "partyserver";
import { YServer, type CallbackOptions } from "y-partyserver";
import * as Y from "yjs";

const SNAPSHOT_KEY = "yjs-snapshot";

/**
 * Yjs room backed by a Durable Object. Each room (e.g. "global-neon-lobby" or a
 * private room ID) has its own document. The full document snapshot is stored in
 * the Durable Object's SQLite-backed storage, so it survives restarts.
 */
export class NeonBoardYServer extends YServer {
  static callbackOptions: CallbackOptions = {
    debounceWait: 2000,
    debounceMaxWait: 10000,
    timeout: 5000,
  };

  async onLoad() {
    const saved = await this.ctx.storage.get<Uint8Array>(SNAPSHOT_KEY);
    if (saved) Y.applyUpdate(this.document, saved);
  }

  async onSave() {
    await this.ctx.storage.put(SNAPSHOT_KEY, Y.encodeStateAsUpdate(this.document));
  }
}

export interface Env {
  Main: DurableObjectNamespace<NeonBoardYServer>;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const response = await routePartykitRequest(request, env);
    return response ?? new Response("Not found", { status: 404 });
  },
};
