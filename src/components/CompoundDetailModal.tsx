"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Compound, Shelf } from "@/lib/types";
import { ADMIN_TYPE_LABELS } from "@/lib/types";
import {
  buildShelfOptions,
  compoundToForm,
  formToCompoundFields,
  isFormValid,
  type CompoundFormData,
} from "@/lib/compoundForm";
import { CompoundArt } from "@/components/CompoundArt";
import { CompoundFormFields } from "@/components/CompoundFormFields";

interface CompoundDetailModalProps {
  compound: Compound | null;
  shelves: Shelf[];
  compounds: Compound[];
  onClose: () => void;
  onUpdate: (id: string, updates: Partial<Compound>) => void;
  onDelete: (id: string) => void;
}

export function CompoundDetailModal({
  compound,
  shelves,
  compounds,
  onClose,
  onUpdate,
  onDelete,
}: CompoundDetailModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<CompoundFormData | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (compound) {
      setForm(compoundToForm(compound));
      setEditing(false);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
      setForm(null);
      setEditing(false);
    }
  }, [compound]);

  function closeDialog() {
    dialogRef.current?.close();
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!compound || !form || !isFormValid(form)) return;

    const updates = formToCompoundFields(form);
    onUpdate(compound.id, updates);
    setEditing(false);
  }

  function handleCancelEdit() {
    if (!compound) return;
    setForm(compoundToForm(compound));
    setEditing(false);
  }

  const shelfOptions = useMemo(
    () => buildShelfOptions(shelves, compounds, compound?.id),
    [shelves, compounds, compound?.id]
  );

  const shelfName = compound
    ? shelves.find((s) => s.id === compound.shelfId)?.name ?? "—"
    : "—";

  const fields = compound
    ? [
        { label: "Shelf", value: shelfName },
        { label: "Dose", value: compound.dose },
        { label: "Frequency", value: compound.frequency },
        ...(compound.totalVolume
          ? [{ label: "Total volume", value: compound.totalVolume }]
          : []),
        ...(compound.source ? [{ label: "Source", value: compound.source }] : []),
        ...(compound.notes ? [{ label: "Notes", value: compound.notes }] : []),
      ]
    : [];

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className="m-auto w-[min(100%,28rem)] max-h-[min(92vh,46rem)] overflow-y-auto rounded-2xl border border-stone-200/80 bg-white p-0 shadow-xl backdrop:bg-stone-900/20 backdrop:backdrop-blur-sm open:animate-fade-in"
    >
      {compound && form ? (
        <>
          <div className="border-b border-stone-100 px-6 py-5">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-end justify-center overflow-hidden rounded-xl bg-stone-50 pb-1 text-stone-700">
                <CompoundArt
                  type={editing ? form.adminType : compound.adminType}
                  size={56}
                />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-2xl text-stone-900">
                  {editing ? "Edit compound" : compound.name}
                </h2>
                <p className="mt-0.5 text-sm text-stone-500">
                  {ADMIN_TYPE_LABELS[editing ? form.adminType : compound.adminType]}
                </p>
              </div>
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
          </div>

          {editing ? (
            <form onSubmit={handleSave} className="px-6 py-5">
              <CompoundFormFields
                form={form}
                onChange={setForm}
                shelfOptions={shelfOptions}
              />
              <div className="mt-5 flex gap-3">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="flex-1 rounded-xl border border-stone-200 px-4 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-sage-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-sage-800"
                >
                  Save changes
                </button>
              </div>
            </form>
          ) : (
            <>
              <dl className="space-y-4 px-6 py-5">
                {fields.map(({ label, value }) => (
                  <div key={label}>
                    <dt className="text-xs font-medium uppercase tracking-wider text-stone-400">
                      {label}
                    </dt>
                    <dd className="mt-1 text-stone-800">{value}</dd>
                  </div>
                ))}
              </dl>

              <div className="flex gap-3 border-t border-stone-100 px-6 py-4">
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="flex-1 rounded-xl border border-stone-200 px-4 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDelete(compound.id);
                    closeDialog();
                  }}
                  className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
                >
                  Remove
                </button>
              </div>
            </>
          )}
        </>
      ) : null}
    </dialog>
  );
}
