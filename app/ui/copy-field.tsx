'use client';

import { useState } from 'react';

/** Leesveld met een kopieerknop. Voor links die je op je telefoon nodig hebt. */
export function CopyField({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="mt-1.5 flex gap-2">
      <input
        readOnly
        value={value}
        aria-label={label}
        onFocus={(e) => e.currentTarget.select()}
        className="min-w-0 flex-1 rounded-im-ctl border border-im-line bg-im-extras px-2.5 py-2 font-mono text-[.78rem] outline-none focus:border-im-accent focus:ring-2 focus:ring-im-accent/25"
      />
      <button
        onClick={copy}
        className="shrink-0 rounded-im-ctl bg-im-ink px-3 py-2 text-[.8rem] font-bold text-white hover:opacity-90"
      >
        {copied ? 'Gekopieerd' : 'Kopieer'}
      </button>
    </div>
  );
}
