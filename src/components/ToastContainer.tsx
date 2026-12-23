import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export type ToastTone = 'gold' | 'success' | 'warning' | 'error';

export interface ToastItem {
  id: string;
  message: string;
  tone: ToastTone;
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-20 left-4 z-[95] flex flex-col items-end gap-2 sm:right-6 sm:left-auto"
    >
      {toasts.map((toast) => {
        const config = {
          success: { border: 'border-[#E6D5B8]/45', icon: CheckCircle2, color: 'text-[#E6D5B8]' },
          gold: { border: 'border-[#C9B38C]/35', icon: Info, color: 'text-[#C9B38C]' },
          warning: { border: 'border-[#8C7248]/60', icon: AlertCircle, color: 'text-[#C9B38C]' },
          error: { border: 'border-rose-400/40', icon: AlertCircle, color: 'text-rose-300' },
        }[toast.tone];
        const Icon = config.icon;

        return (
          <div
            key={toast.id}
            role="status"
            className={`glass-obsidian pointer-events-auto animate-modal-enter flex w-full max-w-sm items-center gap-3 rounded-sm px-4 py-3 text-[#F5F2EB] sm:w-auto sm:min-w-[260px] ${config.border}`}
          >
            <Icon className={`h-4 w-4 shrink-0 ${config.color}`} />
            <span className="font-mono flex-1 text-[11px] leading-snug tracking-wide text-[#F5F2EB]">
              {toast.message}
            </span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center text-[#9C978E] hover:text-[#F5F2EB]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
