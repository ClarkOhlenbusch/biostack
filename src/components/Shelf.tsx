"use client";

import { useEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import type { Compound, Shelf as ShelfType } from "@/lib/types";
import { BottleVisual } from "@/components/CompoundBottle";
import { ShelfTier } from "@/components/ShelfTier";
import { ShelfSettingsModal } from "@/components/ShelfSettingsModal";

type ItemsByShelf = Record<string, string[]>;

interface ShelfBoardProps {
  shelves: ShelfType[];
  compounds: Compound[];
  onSelect: (compound: Compound) => void;
  onArrange: (next: Compound[]) => void;
  onAddToShelf: (shelfId: string) => void;
  onAddShelf: (name: string, capacity: number) => void;
  onUpdateShelf: (id: string, updates: { name: string; capacity: number }) => void;
  onRemoveShelf: (id: string) => void;
  onMoveShelf: (id: string, direction: "up" | "down") => void;
}

function buildMap(shelves: ShelfType[], compounds: Compound[]): ItemsByShelf {
  const map: ItemsByShelf = {};
  for (const shelf of shelves) map[shelf.id] = [];
  for (const compound of compounds) {
    if (map[compound.shelfId]) map[compound.shelfId].push(compound.id);
  }
  return map;
}

export function Shelf({
  shelves,
  compounds,
  onSelect,
  onArrange,
  onAddToShelf,
  onAddShelf,
  onUpdateShelf,
  onRemoveShelf,
  onMoveShelf,
}: ShelfBoardProps) {
  const [itemsByShelf, setItemsByShelf] = useState<ItemsByShelf>(() =>
    buildMap(shelves, compounds)
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  // True while a drag is in flight and briefly after, so the trailing
  // click a drop emits doesn't get mistaken for an "add to shelf" tap.
  const justDraggedRef = useRef(false);

  // Shelf settings modal state
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editingShelf, setEditingShelf] = useState<ShelfType | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    if (activeId) return;
    setItemsByShelf(buildMap(shelves, compounds));
  }, [shelves, compounds, activeId]);

  const compoundById = new Map(compounds.map((c) => [c.id, c]));
  const capacityOf = (shelfId: string) =>
    shelves.find((s) => s.id === shelfId)?.capacity ?? Infinity;

  function findContainer(id: string): string | undefined {
    if (shelves.some((s) => s.id === id)) return id;
    return shelves.find((s) => itemsByShelf[s.id]?.includes(id))?.id;
  }

  function commit(next: ItemsByShelf) {
    const ordered: Compound[] = [];
    for (const shelf of shelves) {
      for (const id of next[shelf.id] ?? []) {
        const compound = compoundById.get(id);
        if (compound) ordered.push({ ...compound, shelfId: shelf.id });
      }
    }
    onArrange(ordered);
  }

  function handleDragStart(event: DragStartEvent) {
    justDraggedRef.current = true;
    setActiveId(String(event.active.id));
  }

  function clearJustDragged() {
    setTimeout(() => {
      justDraggedRef.current = false;
    }, 0);
  }

  function requestAddToShelf(shelfId: string) {
    if (justDraggedRef.current) return;
    onAddToShelf(shelfId);
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;

    const activeIdStr = String(active.id);
    const overIdStr = String(over.id);
    const activeContainer = findContainer(activeIdStr);
    const overContainer = findContainer(overIdStr);

    if (!activeContainer || !overContainer || activeContainer === overContainer) {
      return;
    }

    if (itemsByShelf[overContainer].length >= capacityOf(overContainer)) {
      return;
    }

    setItemsByShelf((prev) => {
      const activeItems = prev[activeContainer];
      const overItems = prev[overContainer];
      const overIsContainer = shelves.some((s) => s.id === overIdStr);
      const overIndex = overItems.indexOf(overIdStr);
      const insertIndex = overIsContainer
        ? overItems.length
        : overIndex >= 0
          ? overIndex
          : overItems.length;

      return {
        ...prev,
        [activeContainer]: activeItems.filter((id) => id !== activeIdStr),
        [overContainer]: [
          ...overItems.slice(0, insertIndex),
          activeIdStr,
          ...overItems.slice(insertIndex),
        ],
      };
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    const activeIdStr = String(active.id);
    const activeContainer = findContainer(activeIdStr);

    if (!activeContainer || !over) {
      setActiveId(null);
      clearJustDragged();
      commit(itemsByShelf);
      return;
    }

    const overIdStr = String(over.id);
    const overContainer = findContainer(overIdStr);

    let next = itemsByShelf;
    if (overContainer && activeContainer === overContainer) {
      const items = itemsByShelf[overContainer];
      const oldIndex = items.indexOf(activeIdStr);
      const overIsContainer = shelves.some((s) => s.id === overIdStr);
      const newIndex = overIsContainer ? items.length - 1 : items.indexOf(overIdStr);
      if (newIndex >= 0 && oldIndex !== newIndex) {
        next = { ...itemsByShelf, [overContainer]: arrayMove(items, oldIndex, newIndex) };
        setItemsByShelf(next);
      }
    }

    setActiveId(null);
    clearJustDragged();
    commit(next);
  }

  function handleDragCancel() {
    setActiveId(null);
    clearJustDragged();
    setItemsByShelf(buildMap(shelves, compounds));
  }

  function openAddShelf() {
    setEditingShelf(null);
    setSettingsOpen(true);
  }

  function openEditShelf(shelf: ShelfType) {
    setEditingShelf(shelf);
    setSettingsOpen(true);
  }

  function handleSaveShelf(name: string, capacity: number) {
    if (editingShelf) {
      onUpdateShelf(editingShelf.id, { name, capacity });
    } else {
      onAddShelf(name, capacity);
    }
  }

  const activeCompound = activeId ? compoundById.get(activeId) ?? null : null;
  const editingCount = editingShelf
    ? compounds.filter((c) => c.shelfId === editingShelf.id).length
    : 0;

  return (
    <div className="mx-auto w-full max-w-4xl px-2 sm:px-4">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <div className="shelf-stack">
          {shelves.map((shelf, index) => {
            const ids = itemsByShelf[shelf.id] ?? [];
            const rowCompounds = ids
              .map((id) => compoundById.get(id))
              .filter((c): c is Compound => Boolean(c));
            return (
              <ShelfTier
                key={shelf.id}
                shelf={shelf}
                compounds={rowCompounds}
                isFirst={index === 0}
                isLast={index === shelves.length - 1}
                dragging={activeId !== null}
                onSelect={onSelect}
                onAddToShelf={requestAddToShelf}
                onEdit={openEditShelf}
                onMove={onMoveShelf}
              />
            );
          })}
        </div>

        <DragOverlay>
          {activeCompound ? (
            <div className="shelf-drag-overlay">
              <BottleVisual compound={activeCompound} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <div className="mt-8 flex justify-center">
        <button
          type="button"
          onClick={openAddShelf}
          className="inline-flex items-center gap-2 rounded-full border border-dashed border-stone-300 px-4 py-2 text-sm font-medium text-stone-500 transition hover:border-sage-400 hover:text-sage-700"
        >
          <Plus size={15} strokeWidth={2} aria-hidden />
          Add shelf
        </button>
      </div>

      <ShelfSettingsModal
        open={settingsOpen}
        shelf={editingShelf}
        itemCount={editingCount}
        canDelete={shelves.length > 1}
        onClose={() => {
          setSettingsOpen(false);
          setEditingShelf(null);
        }}
        onSave={handleSaveShelf}
        onDelete={
          editingShelf ? () => onRemoveShelf(editingShelf.id) : undefined
        }
      />
    </div>
  );
}
