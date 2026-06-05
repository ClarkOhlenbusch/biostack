"use client";

import { useEffect, useRef, useState } from "react";
import type { Shelf } from "@/lib/types";
import {
  DEFAULT_SHELF_CAPACITY,
  MAX_SHELF_CAPACITY,
  MIN_SHELF_CAPACITY,
} from "@/lib/types";

interface ShelfSettingsModalProps {
  open: boolean;
  shelf: Shelf | null;
  itemCount: number;
  canDelete: boolean;
  onClose: () => void;
  onSave: (name: string, capacity: number) => void;
  onDelete?: () => void;
}

export function ShelfSettingsModal({
  open,
  shelf,
  itemCount,
  canDelete,
  onClose,
  onSave,
  onDelete,
}: ShelfSettingsModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState("");
  const [capacity, setCapacity] = useState(DEFAULT_SHELF_CAPACITY);

  const isEdit = shelf !== null;
  const minCapacity = Math.max(MIN_SHELF_CAPACITY, itemCount);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      setName(shelf?.name ?? "");
      setCapacity(shelf?.capacity ?? DEFAULT_SHELF_CAPACITY);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, shelf]);

  function closeDialog() {
    dialogRef.current?.close();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    const safeCapacity = Math.min(
      MAX_SHELF_CAPACITY,
      Math.max(minCapacity, capacity)
    );
    onSave(trimmed, safeCapacity);
    closeDialog();
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className="m-auto w-[min(100%,24rem)] rounded-2xl border border-stone-200/80 bg-white p-0 shadow-xl backdrop:bg-stone-900/20 backdrop:backdrop-blur-sm open:animate-fade-in"
    >
      <div className="flex items-center justify-between border-b border-stone-100 px-6 py-5">
        <h2 className="font-display text-xl text-stone-900">
          {isEdit ? "Shelf settings" : "New shelf"}
        </h2>
        <button
          type="button"
          onClick={closeDialog}
          className="rounded-lg p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-600"
          aria-label="Close"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
            <path
              d="M5 5l10 10M15 5L5 15"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-stone-400">
            Shelf name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Daily, Stims, Recovery"
            required
            autoFocus
            className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-3.5 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-stone-400">
            Max compounds
          </label>
          <input
            type="number"
            value={capacity}
            min={minCapacity}
            max={MAX_SHELF_CAPACITY}
            onChange={(e) => setCapacity(Number(e.target.value))}
            className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-3.5 py-2.5 text-sm text-stone-800 focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200"
          />
          {isEdit && itemCount > 0 && (
            <p className="mt-1.5 text-xs text-stone-400">
              Holds {itemCount} now — can&apos;t go below that.
            </p>
          )}
        </div>

        <button
          type="submit"
          className="w-full rounded-xl bg-sage-700 py-2.5 text-sm font-medium text-white transition hover:bg-sage-800"
        >
          {isEdit ? "Save shelf" : "Create shelf"}
        </button>

        {isEdit && onDelete && (
          <button
            type="button"
            disabled={!canDelete}
            onClick={() => {
              onDelete();
              closeDialog();
            }}
            className="w-full rounded-xl border border-red-200 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
            title={canDelete ? undefined : "You need at least one shelf"}
          >
            Delete shelf{itemCount > 0 ? ` & its ${itemCount} compounds` : ""}
          </button>
        )}
      </form>
    </dialog>
  );
}
