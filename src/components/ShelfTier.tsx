"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, rectSortingStrategy } from "@dnd-kit/sortable";
import { ChevronDown, ChevronUp, Settings2 } from "lucide-react";
import type { Compound, Shelf } from "@/lib/types";
import {
  CompoundBottleLabel,
  SortableBottle,
} from "@/components/CompoundBottle";

interface ShelfTierProps {
  shelf: Shelf;
  compounds: Compound[];
  isFirst: boolean;
  isLast: boolean;
  dragging: boolean;
  onSelect: (compound: Compound) => void;
  onAddToShelf: (shelfId: string) => void;
  onEdit: (shelf: Shelf) => void;
  onMove: (id: string, direction: "up" | "down") => void;
}

export function ShelfTier({
  shelf,
  compounds,
  isFirst,
  isLast,
  dragging,
  onSelect,
  onAddToShelf,
  onEdit,
  onMove,
}: ShelfTierProps) {
  const { setNodeRef, isOver } = useDroppable({ id: shelf.id });
  const atCapacity = compounds.length >= shelf.capacity;

  function handleShelfClick(e: React.MouseEvent<HTMLDivElement>) {
    // Ignore clicks on a compound bottle (they open the detail view) and any
    // other interactive control — only empty shelf space adds a compound.
    if ((e.target as HTMLElement).closest("button")) return;
    onAddToShelf(shelf.id);
  }

  return (
    <div className="shelf-tier">
      <div className="shelf-tier-header">
        <div className="flex items-center gap-2.5">
          <span className="shelf-nameplate font-display">{shelf.name}</span>
          <span
            className={`shelf-capacity ${atCapacity ? "shelf-capacity-full" : ""}`}
          >
            {compounds.length} / {shelf.capacity}
          </span>
        </div>

        <div className="shelf-tier-controls">
          <button
            type="button"
            onClick={() => onMove(shelf.id, "up")}
            disabled={isFirst}
            className="shelf-ctrl-btn"
            aria-label="Move shelf up"
          >
            <ChevronUp size={16} />
          </button>
          <button
            type="button"
            onClick={() => onMove(shelf.id, "down")}
            disabled={isLast}
            className="shelf-ctrl-btn"
            aria-label="Move shelf down"
          >
            <ChevronDown size={16} />
          </button>
          <button
            type="button"
            onClick={() => onEdit(shelf)}
            className="shelf-ctrl-btn"
            aria-label="Shelf settings"
          >
            <Settings2 size={15} />
          </button>
        </div>
      </div>

      <div
        ref={setNodeRef}
        onClick={handleShelfClick}
        title={`Add a compound to ${shelf.name}`}
        className={`shelf-droppable cursor-pointer ${isOver ? "shelf-droppable-over" : ""}`}
      >
        <SortableContext
          items={compounds.map((c) => c.id)}
          strategy={rectSortingStrategy}
        >
          <div className="shelf-stage">
            {compounds.length === 0 ? (
              <p className="shelf-tier-empty">
                Click to add a compound — or drag one here
              </p>
            ) : (
              <div className="shelf-items">
                {compounds.map((compound) => (
                  <SortableBottle
                    key={compound.id}
                    compound={compound}
                    onSelect={onSelect}
                  />
                ))}
              </div>
            )}
          </div>
        </SortableContext>

        <div className="shelf-plank">
          <div className="shelf-plank-top" aria-hidden />
          <div className="shelf-plank-edge" aria-hidden />
        </div>

        {compounds.length > 0 && (
          <div
            className={`shelf-labels transition-opacity duration-200 ${
              dragging ? "opacity-30" : "opacity-100"
            }`}
          >
            {compounds.map((compound) => (
              <CompoundBottleLabel key={compound.id} compound={compound} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
