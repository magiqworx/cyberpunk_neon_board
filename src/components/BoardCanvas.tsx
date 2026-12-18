import { useRef, useState } from "react";
import { Stage, Layer, Line, Group, Rect, Text } from "react-konva";
import type { KonvaEventObject } from "konva/lib/Node";
import type { BoardActions } from "../hooks/useBoardElements";
import {
  type BoardElement,
  type NeonColor,
  type StickyElement,
  type StrokeElement,
  type Tool,
  STICKY_SIZE,
  getElementBounds,
} from "../types/board";
import { StickyNoteEditor } from "./StickyNoteEditor";

const MIN_POINT_DISTANCE = 2;
const SELECTION_PADDING = 6;

interface BoardCanvasProps {
  width: number;
  height: number;
  elements: BoardElement[];
  actions: BoardActions;
  tool: Tool;
  color: NeonColor;
  strokeWidth: number;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onPointerMove: (x: number, y: number) => void;
  onPointerLeave: () => void;
}

export function BoardCanvas({
  width,
  height,
  elements,
  actions,
  tool,
  color,
  strokeWidth,
  selectedId,
  onSelect,
  onPointerMove,
  onPointerLeave,
}: BoardCanvasProps) {
  const [draft, setDraft] = useState<number[] | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const draftRef = useRef<number[] | null>(null);
  const pointerDownRef = useRef(false);

  const interactive = tool === "select" || tool === "eraser" || tool === "sticky";
  const editing = elements.find((el): el is StickyElement => el.id === editingId && el.type === "sticky");
  const selected = selectedId ? elements.find((el) => el.id === selectedId) : undefined;

  const finishStroke = () => {
    const points = draftRef.current;
    draftRef.current = null;
    setDraft(null);
    if (points) actions.addStroke(points, color, strokeWidth);
  };

  const handlePointerDown = (e: KonvaEventObject<PointerEvent>) => {
    pointerDownRef.current = true;
    const stage = e.target.getStage();
    const pos = stage?.getPointerPosition();
    if (!stage || !pos) return;
    const onEmptySpace = e.target === stage;

    if (tool === "pen") {
      draftRef.current = [pos.x, pos.y];
      setDraft(draftRef.current);
    } else if (tool === "sticky" && onEmptySpace) {
      const id = actions.addSticky(
        pos.x - STICKY_SIZE.width / 2,
        pos.y - STICKY_SIZE.height / 2,
        color,
      );
      onSelect(id);
    } else if (tool === "select" && onEmptySpace) {
      setEditingId(null);
      onSelect(null);
    }
  };

  const handlePointerMove = (e: KonvaEventObject<PointerEvent>) => {
    const pos = e.target.getStage()?.getPointerPosition();
    if (!pos) return;
    onPointerMove(pos.x, pos.y);

    const current = draftRef.current;
    if (!current) return;
    const lastX = current[current.length - 2];
    const lastY = current[current.length - 1];
    if (Math.hypot(pos.x - lastX, pos.y - lastY) < MIN_POINT_DISTANCE) return;
    draftRef.current = [...current, pos.x, pos.y];
    setDraft(draftRef.current);
  };

  const handlePointerUp = () => {
    pointerDownRef.current = false;
    finishStroke();
  };

  const handlePointerLeave = () => {
    pointerDownRef.current = false;
    onPointerLeave();
    finishStroke();
  };

  const handleElementDown = (el: BoardElement) => {
    if (tool === "eraser") {
      actions.deleteElement(el.id);
    } else if (tool === "select" || tool === "sticky") {
      onSelect(el.id);
    }
  };

  const handleElementEnter = (el: BoardElement) => {
    // Drag across shapes with the eraser held down to erase them.
    if (tool === "eraser" && pointerDownRef.current) actions.deleteElement(el.id);
  };

  return (
    <div className="absolute inset-0 touch-none">
      <Stage
        width={width}
        height={height}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerLeave}
      >
        <Layer>
          {elements.map((el) =>
            el.type === "stroke" ? (
              <StrokeShape
                key={el.id}
                element={el}
                interactive={interactive}
                draggable={tool === "select"}
                onDown={() => handleElementDown(el)}
                onEnter={() => handleElementEnter(el)}
                onDragEnd={(x, y) => actions.moveElement(el.id, x, y)}
              />
            ) : (
              <StickyShape
                key={el.id}
                element={el}
                interactive={interactive}
                draggable={tool === "select"}
                hidden={editingId === el.id}
                onDown={() => handleElementDown(el)}
                onEnter={() => handleElementEnter(el)}
                onDoubleClick={() => {
                  if (tool === "select" || tool === "sticky") setEditingId(el.id);
                }}
                onDragEnd={(x, y) => actions.moveElement(el.id, x, y)}
              />
            ),
          )}

          {draft && (
            <Line
              points={draft}
              stroke={color}
              strokeWidth={strokeWidth}
              lineCap="round"
              lineJoin="round"
              shadowColor={color}
              shadowBlur={15}
              shadowOpacity={0.9}
              listening={false}
              perfectDrawEnabled={false}
            />
          )}

          {selected && (
            <SelectionOutline element={selected} />
          )}
        </Layer>
      </Stage>

      {editing && (
        <StickyNoteEditor
          key={editing.id}
          element={editing}
          onChange={(text) => actions.updateStickyText(editing.id, text)}
          onClose={() => setEditingId(null)}
        />
      )}
    </div>
  );
}

function SelectionOutline({ element }: { element: BoardElement }) {
  const b = getElementBounds(element);
  return (
    <Rect
      x={b.x - SELECTION_PADDING}
      y={b.y - SELECTION_PADDING}
      width={b.width + SELECTION_PADDING * 2}
      height={b.height + SELECTION_PADDING * 2}
      stroke="#ffffff"
      strokeWidth={1}
      dash={[6, 4]}
      listening={false}
    />
  );
}

interface ShapeProps {
  interactive: boolean;
  draggable: boolean;
  onDown: () => void;
  onEnter: () => void;
  onDragEnd: (x: number, y: number) => void;
}

function StrokeShape({
  element,
  interactive,
  draggable,
  onDown,
  onEnter,
  onDragEnd,
}: ShapeProps & { element: StrokeElement }) {
  return (
    <Line
      x={element.x}
      y={element.y}
      points={element.points}
      stroke={element.color}
      strokeWidth={element.strokeWidth}
      lineCap="round"
      lineJoin="round"
      shadowColor={element.color}
      shadowBlur={15}
      shadowOpacity={0.9}
      hitStrokeWidth={Math.max(16, element.strokeWidth)}
      listening={interactive}
      draggable={draggable}
      perfectDrawEnabled={false}
      onPointerDown={onDown}
      onPointerEnter={onEnter}
      onDragEnd={(e) => onDragEnd(e.target.x(), e.target.y())}
    />
  );
}

function StickyShape({
  element,
  interactive,
  draggable,
  hidden,
  onDown,
  onEnter,
  onDoubleClick,
  onDragEnd,
}: ShapeProps & {
  element: StickyElement;
  hidden: boolean;
  onDoubleClick: () => void;
}) {
  const hasText = element.text.length > 0;
  return (
    <Group
      x={element.x}
      y={element.y}
      listening={interactive}
      draggable={draggable}
      onPointerDown={onDown}
      onPointerEnter={onEnter}
      onDblClick={onDoubleClick}
      onDblTap={onDoubleClick}
      onDragEnd={(e) => onDragEnd(e.target.x(), e.target.y())}
    >
      <Rect
        width={element.width}
        height={element.height}
        fill="#0b0b10"
        stroke={element.color}
        strokeWidth={2}
        cornerRadius={6}
        shadowColor={element.color}
        shadowBlur={12}
        shadowOpacity={0.6}
        perfectDrawEnabled={false}
      />
      <Text
        x={12}
        y={12}
        width={element.width - 24}
        height={element.height - 24}
        text={hasText ? element.text : "Double-click to edit"}
        fontSize={18}
        lineHeight={1.3}
        fontFamily="ui-monospace, Menlo, monospace"
        fill={hasText ? "#f4f4f5" : "#52525b"}
        wrap="word"
        opacity={hidden ? 0 : 1}
        listening={false}
      />
    </Group>
  );
}
