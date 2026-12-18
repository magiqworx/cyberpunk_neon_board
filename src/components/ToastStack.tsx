import type { Toast } from "../hooks/useToast";

interface ToastStackProps {
  toasts: Toast[];
}

export function ToastStack({ toasts }: ToastStackProps) {
  return (
    <div className="pointer-events-none fixed right-6 top-5 z-40 flex flex-col items-end gap-2" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`rounded-lg border bg-zinc-900/80 px-4 py-2 font-mono text-xs backdrop-blur-md ${
            toast.tone === "error"
              ? "border-neon-pink text-neon-pink shadow-[0_0_12px_rgba(255,0,255,0.5)]"
              : "border-neon-cyan text-neon-cyan shadow-glow-cyan"
          }`}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}
