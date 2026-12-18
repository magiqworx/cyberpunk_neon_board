import { useEffect, useRef, useState } from "react";
import type { StickyElement } from "../types/board";

interface StickyNoteEditorProps {
  element: StickyElement;
  onChange: (text: string) => void;
  onClose: () => void;
}

/**
 * HTML textarea overlaid on a sticky note while it is being edited.
 * Changes are written through on each keystroke so collaborators see them live.
 */
export function StickyNoteEditor({ element, onChange, onClose }: StickyNoteEditorProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [draft, setDraft] = useState(element.text);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    node.focus();
    node.setSelectionRange(node.value.length, node.value.length);
  }, []);

  return (
    <textarea
      ref={ref}
      aria-label="Sticky note text"
      value={draft}
      onChange={(e) => {
        setDraft(e.target.value);
        onChange(e.target.value);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") ref.current?.blur();
      }}
      onBlur={onClose}
      className="absolute resize-none rounded-md border-2 bg-[#0b0b10] p-3 font-mono text-[18px] leading-[1.3] text-zinc-100 outline-none"
      style={{
        left: element.x,
        top: element.y,
        width: element.width,
        height: element.height,
        borderColor: element.color,
        boxShadow: `0 0 12px ${element.color}99`,
      }}
    />
  );
}
