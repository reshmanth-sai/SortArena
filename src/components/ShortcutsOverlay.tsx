/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';
import { X, Keyboard } from 'lucide-react';

const SHORTCUTS: { keys: string[]; label: string }[] = [
  { keys: ['Space'], label: 'Play / pause the trace' },
  { keys: ['←'], label: 'Step back one frame' },
  { keys: ['→'], label: 'Step forward one frame' },
  { keys: ['R'], label: 'Reset to the first frame' },
  { keys: ['?'], label: 'Open / close this reference' },
  { keys: ['Esc'], label: 'Close this reference' },
];

interface ShortcutsOverlayProps {
  open: boolean;
  onClose: () => void;
  theme: 'midnight' | 'washi' | 'nordic' | 'cyberpunk';
}

/**
 * Keyboard shortcuts already existed but were invisible. This is the discovery
 * surface for them — opened with `?`, dismissed with Esc or a click outside.
 */
export default function ShortcutsOverlay({ open, onClose, theme }: ShortcutsOverlayProps) {
  const isLight = theme === 'washi';
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);

  if (!open) return null;

  const panelStyle = isLight
    ? 'border-[#E8DDD5] bg-[#FFFDF9] text-[#5B4636] shadow-[0_20px_60px_rgba(80,60,40,0.18)]'
    : 'border-white/10 bg-[#0b0f19] text-slate-100 shadow-[0_20px_60px_rgba(0,0,0,0.6)]';

  const rowStyle = isLight ? 'border-[#E8DDD5] bg-[#FAF8F5]' : 'border-white/5 bg-white/[0.03]';
  const keyStyle = isLight
    ? 'border-[#E8DDD5] bg-[#FFFDF9] text-[#B36A42]'
    : 'border-white/10 bg-black/40 text-cyan-300';
  const mutedStyle = isLight ? 'text-[#8A7261]' : 'text-slate-400';
  const accentStyle = isLight ? 'text-[#B36A42]' : 'text-cyan-400';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-title"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-md rounded-2xl border p-6 ${panelStyle}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className={`p-2 rounded-xl border ${rowStyle} ${accentStyle}`}>
              <Keyboard size={16} className="stroke-[2.5]" />
            </span>
            <h2 id="shortcuts-title" className="text-sm font-bold font-display-sans tracking-wide uppercase">
              Keyboard shortcuts
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close the keyboard shortcuts reference"
            className={`p-2 rounded-xl border cursor-pointer active:scale-95 ${rowStyle}`}
          >
            <X size={14} className="stroke-[2.5]" />
          </button>
        </div>

        <ul className="mt-5 flex flex-col gap-2">
          {SHORTCUTS.map(({ keys, label }) => (
            <li key={label} className={`flex items-center justify-between gap-4 px-4 py-3 rounded-xl border ${rowStyle}`}>
              <span className={`text-xs font-mono ${mutedStyle}`}>{label}</span>
              <span className="flex items-center gap-1 shrink-0">
                {keys.map((k) => (
                  <kbd key={k} className={`px-2 py-1 rounded-lg border text-[10px] font-mono font-bold ${keyStyle}`}>
                    {k}
                  </kbd>
                ))}
              </span>
            </li>
          ))}
        </ul>

        <p className={`mt-4 text-[11px] font-mono leading-relaxed ${mutedStyle}`}>
          Shortcuts are ignored while a text field is focused, so typing a custom vector will not trigger playback.
        </p>
      </div>
    </div>
  );
}
