/** The five neon colors available on the board. */
export const NEON_COLORS = {
  cyan: "#00f3ff",
  pink: "#ff00ff",
  green: "#39ff14",
  yellow: "#fff01f",
  white: "#ffffff",
} as const;

export type NeonColor = (typeof NEON_COLORS)[keyof typeof NEON_COLORS];

export const NEON_COLOR_LIST = Object.values(NEON_COLORS) as NeonColor[];

export const STROKE_WIDTHS = {
  thin: 2,
  medium: 6,
  thick: 12,
} as const;

export type StrokeWidthName = keyof typeof STROKE_WIDTHS;

export type Tool = "pen" | "sticky" | "select" | "eraser";

export const STICKY_SIZE = { width: 200, height: 160 } as const;

/** Freehand neon stroke. `points` are relative to (x, y). */
export interface StrokeElement {
  id: string;
  type: "stroke";
  x: number;
  y: number;
  points: number[];
  color: NeonColor;
  strokeWidth: number;
  createdAt: number;
}

/** Dark neon-bordered sticky note with editable text. */
export interface StickyElement {
  id: string;
  type: "sticky";
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  color: NeonColor;
  createdAt: number;
}

export type BoardElement = StrokeElement | StickyElement;

export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Axis-aligned bounding box of an element in board (screen) coordinates. */
export function getElementBounds(el: BoardElement): Bounds {
  if (el.type === "sticky") {
    return { x: el.x, y: el.y, width: el.width, height: el.height };
  }
  const pad = el.strokeWidth / 2;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < el.points.length; i += 2) {
    minX = Math.min(minX, el.points[i]);
    maxX = Math.max(maxX, el.points[i]);
    minY = Math.min(minY, el.points[i + 1]);
    maxY = Math.max(maxY, el.points[i + 1]);
  }
  if (!Number.isFinite(minX)) {
    return { x: el.x, y: el.y, width: 0, height: 0 };
  }
  return {
    x: el.x + minX - pad,
    y: el.y + minY - pad,
    width: maxX - minX + pad * 2,
    height: maxY - minY + pad * 2,
  };
}

/** Short random id for board elements. */
export function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
