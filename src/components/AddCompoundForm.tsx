"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { Plus } from "lucide-react";
import type { Compound, Shelf } from "@/lib/types";
import {
  buildShelfOptions,
  emptyCompoundForm,
  firstAvailableShelfId,
  formToCompoundFields,
  isFormValid,
  type CompoundFormData,
} from "@/lib/compoundForm";
import { CompoundFormFields } from "@/components/CompoundFormFields";

interface AddCompoundFormProps {
  shelves: Shelf[];
  compounds: Compound[];
  onAdd: (compound: Omit<Compound, "id" | "createdAt">) => void;
}

export interface AddCompoundHandle {
  /** Open the dialog with a specific shelf preselected. */
  openForShelf: (shelfId: string) => void;
}

export const AddCompoundForm = forwardRef<AddCompoundHandle, AddCompoundFormProps>(
  function AddCompoundForm({ shelves, compounds, onAdd }, ref) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<CompoundFormData>(emptyCompoundForm);

  const shelfOptions = useMemo(
    () => buildShelfOptions(shelves, compounds),
    [shelves, compounds]
  );

  useImperativeHandle(
    ref,
    () => ({
      openForShelf(shelfId: string) {
        setForm({ ...emptyCompoundForm, shelfId });
        setOpen(true);
      },
    }),
    []
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  function handleClose() {
    setOpen(false);
  }

  function openDialog() {
    setForm({
      ...emptyCompoundForm,
      shelfId: firstAvailableShelfId(shelfOptions),
    });
    setOpen(true);
  }

  function closeDialog() {
    dialogRef.current?.close();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isFormValid(form)) return;

    onAdd(formToCompoundFields(form));
    closeDialog();
  }

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        className="inline-flex items-center gap-2 rounded-full bg-sage-700 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-sage-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 focus-visible:ring-offset-2"
      >
        <Plus size={16} strokeWidth={2} aria-hidden />
        Add compound
      </button>

      <dialog
        ref={dialogRef}
        onClose={handleClose}
        className="m-auto w-[min(100%,28rem)] max-h-[min(90vh,44rem)] overflow-y-auto rounded-2xl border border-stone-200/80 bg-white p-0 shadow-xl backdrop:bg-stone-900/20 backdrop:backdrop-blur-sm open:animate-fade-in"
      >
        <div className="sticky top-0 z-10 border-b border-stone-100 bg-white px-6 py-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl text-stone-900">New compound</h2>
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

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          <CompoundFormFields
            form={form}
            onChange={setForm}
            shelfOptions={shelfOptions}
          />
          <button
            type="submit"
            disabled={!isFormValid(form)}
            className="w-full rounded-xl bg-sage-700 py-2.5 text-sm font-medium text-white transition hover:bg-sage-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Add to shelf
          </button>
        </form>
      </dialog>
    </>
  );
});
