import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as Y from "yjs";
import {
  type BoardElement,
  type NeonColor,
  STICKY_SIZE,
  createId,
} from "../types/board";

/** Transaction origin for all local user edits. Only these are undoable. */
export const LOCAL_ORIGIN = "local-user";

const ELEMENTS_KEY = "elements";

type ElementMap = Y.Map<Y.Map<unknown>>;

export interface BoardActions {
  addStroke: (points: number[], color: NeonColor, strokeWidth: number) => string | null;
  addSticky: (x: number, y: number, color: NeonColor) => string;
  moveElement: (id: string, x: number, y: number) => void;
  updateStickyText: (id: string, text: string) => void;
  deleteElement: (id: string) => void;
}

/** Used before the room document exists, so callers never need a null check. */
const NOOP_ACTIONS: BoardActions = {
  addStroke: () => null,
  addSticky: () => "",
  moveElement: () => {},
  updateStickyText: () => {},
  deleteElement: () => {},
};

function readElements(map: ElementMap): BoardElement[] {
  const list: BoardElement[] = [];
  map.forEach((ym) => list.push(ym.toJSON() as BoardElement));
  return list.sort((a, b) => a.createdAt - b.createdAt);
}

/**
 * Board elements stored as a Y.Map<id, Y.Map<fields>>, rendered as plain objects.
 * Undo is scoped to local origin, so remote users' edits are never undone.
 */
export function useBoardElements(doc: Y.Doc | null) {
  const [elements, setElements] = useState<BoardElement[]>([]);
  const [canUndo, setCanUndo] = useState(false);
  const undoManagerRef = useRef<Y.UndoManager | null>(null);

  useEffect(() => {
    if (!doc) return;
    const map: ElementMap = doc.getMap(ELEMENTS_KEY);
    const undoManager = new Y.UndoManager(map, {
      trackedOrigins: new Set([LOCAL_ORIGIN]),
    });
    undoManagerRef.current = undoManager;

    const refresh = () => setElements(readElements(map));
    const refreshUndo = () => setCanUndo(undoManager.undoStack.length > 0);

    map.observeDeep(refresh);
    undoManager.on("stack-item-added", refreshUndo);
    undoManager.on("stack-item-popped", refreshUndo);
    refresh();
    refreshUndo();

    return () => {
      map.unobserveDeep(refresh);
      undoManager.off("stack-item-added", refreshUndo);
      undoManager.off("stack-item-popped", refreshUndo);
      undoManager.destroy();
      undoManagerRef.current = null;
      setElements([]);
      setCanUndo(false);
    };
  }, [doc]);

  const actions = useMemo<BoardActions>(() => {
    if (!doc) return NOOP_ACTIONS;
    const map: ElementMap = doc.getMap(ELEMENTS_KEY);
    const transact = (fn: () => void) => doc.transact(fn, LOCAL_ORIGIN);

    return {
      addStroke(points, color, strokeWidth) {
        if (points.length < 4) return null;
        const [originX, originY] = points;
        const relative = points.map((v, i) => (i % 2 === 0 ? v - originX : v - originY));
        const id = createId();
        transact(() => {
          map.set(
            id,
            new Y.Map<unknown>(
              Object.entries({
                id,
                type: "stroke",
                x: originX,
                y: originY,
                points: relative,
                color,
                strokeWidth,
                createdAt: Date.now(),
              }),
            ),
          );
        });
        return id;
      },
      addSticky(x, y, color) {
        const id = createId();
        transact(() => {
          map.set(
            id,
            new Y.Map<unknown>(
              Object.entries({
                id,
                type: "sticky",
                x,
                y,
                width: STICKY_SIZE.width,
                height: STICKY_SIZE.height,
                text: "",
                color,
                createdAt: Date.now(),
              }),
            ),
          );
        });
        return id;
      },
      moveElement(id, x, y) {
        const ym = map.get(id);
        if (!ym) return;
        transact(() => {
          ym.set("x", x);
          ym.set("y", y);
        });
      },
      updateStickyText(id, text) {
        const ym = map.get(id);
        if (!ym) return;
        transact(() => ym.set("text", text));
      },
      deleteElement(id) {
        if (!map.has(id)) return;
        transact(() => map.delete(id));
      },
    };
  }, [doc]);

  const undo = useCallback(() => {
    undoManagerRef.current?.undo();
  }, []);

  return { elements, actions, canUndo, undo };
}
