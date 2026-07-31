"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ADMIN_TYPE_LABELS,
} from "@/lib/types";
import {
  suggestCompounds,
  type LibraryEntry,
} from "@/lib/compoundLibrary";
import { CompoundArt } from "@/components/CompoundArt";

interface NameComboboxProps {
  value: string;
  onChange: (value: string) => void;
  /** Fired when a library suggestion is chosen — lets the parent auto-fill type. */
  onPick: (entry: LibraryEntry) => void;
  placeholder?: string;
  autoFocus?: boolean;
}

export function NameCombobox({
  value,
  onChange,
  onPick,
  placeholder,
  autoFocus,
}: NameComboboxProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const suggestions = useMemo(() => suggestCompounds(value), [value]);
  const show = open && suggestions.length > 0;

  useEffect(() => {
    setActive(0);
  }, [value]);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  function choose(entry: LibraryEntry) {
    onChange(entry.name);
    onPick(entry);
    setOpen(false);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!show) {
      if (e.key === "ArrowDown" && suggestions.length > 0) setOpen(true);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === "Enter") {
      // Only intercept Enter when a suggestion is highlighted, so plain
      // free-text names still submit the form normally.
      e.preventDefault();
      choose(suggestions[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div ref={wrapRef} className="relative">
      <input
        type="text"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        required
        autoFocus={autoFocus}
        autoComplete="off"
        role="combobox"
        aria-expanded={show}
        aria-autocomplete="list"
        className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-3.5 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200"
      />

      {show && (
        <ul className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-xl border border-stone-200 bg-white py-1 shadow-lg">
          {suggestions.map((entry, i) => (
            <li key={entry.name}>
              <button
                type="button"
                // onMouseDown (not onClick) so it fires before the input blur.
                onMouseDown={(e) => {
                  e.preventDefault();
                  choose(entry);
                }}
                onMouseEnter={() => setActive(i)}
                className={`flex w-full items-center gap-2.5 px-3 py-1.5 text-left text-sm transition ${
                  i === active ? "bg-sage-50 text-sage-900" : "text-stone-700"
                }`}
              >
                <CompoundArt
                  type={entry.adminType}
                  size={26}
                  className="shrink-0 text-stone-500"
                />
                <span className="flex-1 truncate">{entry.name}</span>
                <span className="shrink-0 text-xs text-stone-400">
                  {ADMIN_TYPE_LABELS[entry.adminType]}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
