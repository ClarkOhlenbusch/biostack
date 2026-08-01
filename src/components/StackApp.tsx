"use client";

import { useRef, useState } from "react";
import type { Compound } from "@/lib/types";
import { useStack } from "@/hooks/useStack";
import { Shelf } from "@/components/Shelf";
import { AddCompoundForm, type AddCompoundHandle } from "@/components/AddCompoundForm";
import { CompoundDetailModal } from "@/components/CompoundDetailModal";
import { AuthHeader, AuthPanel, useAuthActions } from "@/components/AuthPanel";

export function StackApp() {
  const {
    user,
    shelves,
    compounds,
    hydrated,
    addCompound,
    updateCompound,
    removeCompound,
    reorderCompounds,
    addShelf,
    updateShelf,
    removeShelf,
    moveShelf,
  } = useStack();
  const { signOut } = useAuthActions();
  const [selected, setSelected] = useState<Compound | null>(null);
  const addFormRef = useRef<AddCompoundHandle>(null);

  function handleUpdate(id: string, updates: Partial<Compound>) {
    updateCompound(id, updates);
    setSelected((prev) => (prev?.id === id ? { ...prev, ...updates } : prev));
  }

  if (!user) {
    return (
      <>
        <header className="border-b border-stone-200/60 bg-white/80 backdrop-blur-sm">
          <div className="mx-auto flex max-w-4xl items-center px-6 py-5">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-sage-600">
                BioStack
              </p>
              <h1 className="font-display text-2xl text-stone-900 sm:text-3xl">
                Your current stack
              </h1>
            </div>
          </div>
        </header>
        <AuthPanel />
      </>
    );
  }

  return (
    <>
      <header className="border-b border-stone-200/60 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-sage-600">
              BioStack
            </p>
            <h1 className="font-display text-2xl text-stone-900 sm:text-3xl">
              Your current stack
            </h1>
          </div>
          <div className="flex items-center gap-4">
            {hydrated && compounds.length > 0 && (
              <p className="hidden text-sm text-stone-500 sm:block">
                {compounds.length} compound{compounds.length !== 1 ? "s" : ""}{" "}
                on {shelves.length} shel{shelves.length !== 1 ? "ves" : "f"}
              </p>
            )}
            <AuthHeader email={user.email ?? ""} onSignOut={signOut} />
          </div>
        </div>
      </header>

      <main className="flex-1 px-2 py-10 sm:px-4 sm:py-14">
        <div className="mx-auto mb-10 flex max-w-4xl justify-center">
          <AddCompoundForm
            ref={addFormRef}
            shelves={shelves}
            compounds={compounds}
            onAdd={addCompound}
          />
        </div>

        {!hydrated ? (
          <div className="mx-auto max-w-3xl animate-pulse rounded-sm bg-stone-100/80 py-24" />
        ) : (
          <Shelf
            shelves={shelves}
            compounds={compounds}
            onSelect={setSelected}
            onArrange={reorderCompounds}
            onAddToShelf={(shelfId) => addFormRef.current?.openForShelf(shelfId)}
            onAddShelf={addShelf}
            onUpdateShelf={updateShelf}
            onRemoveShelf={removeShelf}
            onMoveShelf={moveShelf}
          />
        )}
      </main>

      <CompoundDetailModal
        compound={selected}
        shelves={shelves}
        compounds={compounds}
        onClose={() => setSelected(null)}
        onUpdate={handleUpdate}
        onDelete={removeCompound}
      />
    </>
  );
}
