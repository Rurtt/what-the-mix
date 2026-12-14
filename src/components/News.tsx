import { X } from "lucide-react";

export function News({ text, close }: { text: string; close: () => void }) {
  return (
    <div className="news" role="status">
      <span>{text}</span>
      <button aria-label="Dismiss" onClick={close}>
        <X size={18} />
      </button>
    </div>
  );
}
