import { useEffect, useState } from "react";
import { BoardCanvas } from "./components/BoardCanvas";
import { Header } from "./components/Header";
import { RemoteCursors } from "./components/RemoteCursors";
import { ToastStack } from "./components/ToastStack";
import { Toolbar } from "./components/Toolbar";
import { useBoardElements } from "./hooks/useBoardElements";
import { useLocalUser } from "./hooks/useLocalUser";
import { useRemoteCursors } from "./hooks/useRemoteCursors";
import { useRoomId } from "./hooks/useRoomId";
import { useToast } from "./hooks/useToast";
import { useWindowSize } from "./hooks/useWindowSize";
import { useYjsRoom } from "./hooks/useYjsRoom";
import { NEON_COLORS, type NeonColor, STROKE_WIDTHS, type Tool } from "./types/board";

export default function App() {
  const { roomId, createPrivateRoom } = useRoomId();
  const session = useYjsRoom(roomId);
  const { elements, actions, canUndo, undo } = useBoardElements(session?.doc ?? null);
  const user = useLocalUser();
  const { cursors, publishCursor, clearCursor } = useRemoteCursors(session?.awareness ?? null, user);
  const { toasts, show } = useToast();
  const { width, height } = useWindowSize();

  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useState<NeonColor>(NEON_COLORS.cyan);
  const [strokeWidth, setStrokeWidth] = useState<number>(STROKE_WIDTHS.medium);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Keyboard shortcuts: Ctrl/Cmd+Z undo, Delete/Backspace removes the selected element.
  // Ignored while typing in a text field.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target;
      if (target instanceof HTMLElement && target.closest("textarea, input")) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((e.key === "Delete" || e.key === "Backspace") && selectedId) {
        actions.deleteElement(selectedId);
        setSelectedId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [actions, selectedId, undo]);

  // Selection belongs to a room; clear it when the room changes.
  useEffect(() => {
    setSelectedId(null);
  }, [roomId]);

  const handleNewPrivateRoom = () => {
    createPrivateRoom();
    show("New private room created. Share the link to invite people.");
  };

  const handleShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      show("Link copied to clipboard");
    } catch {
      show("Could not copy automatically. Copy the link from the address bar.", "error");
    }
  };

  return (
    <div className="dot-grid relative h-full w-full overflow-hidden">
      <Header status={session?.status ?? "connecting"} />
      <BoardCanvas
        width={width}
        height={height}
        elements={elements}
        actions={actions}
        tool={tool}
        color={color}
        strokeWidth={strokeWidth}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onPointerMove={publishCursor}
        onPointerLeave={clearCursor}
      />
      <RemoteCursors cursors={cursors} />
      <Toolbar
        tool={tool}
        onToolChange={setTool}
        color={color}
        onColorChange={setColor}
        strokeWidth={strokeWidth}
        onStrokeWidthChange={setStrokeWidth}
        canUndo={canUndo}
        onUndo={undo}
        onNewPrivateRoom={handleNewPrivateRoom}
        onShareLink={handleShareLink}
      />
      <ToastStack toasts={toasts} />
    </div>
  );
}
