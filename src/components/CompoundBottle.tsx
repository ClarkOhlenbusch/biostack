"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Compound } from "@/lib/types";
import { CompoundArt } from "@/components/CompoundArt";

const ART_HEIGHT = 112;

export function BottleVisual({ compound }: { compound: Compound }) {
  return (
    <>
      <span className="shelf-contact-shadow" aria-hidden />
      <span className="shelf-item-art text-stone-700">
        <CompoundArt type={compound.adminType} size={ART_HEIGHT} />
      </span>
    </>
  );
}

interface SortableBottleProps {
  compound: Compound;
  onSelect: (compound: Compound) => void;
}

export function SortableBottle({ compound, onSelect }: SortableBottleProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: compound.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
    touchAction: "none",
  };

  return (
    <button
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onSelect(compound)}
      className="shelf-item w-24 shrink-0 sm:w-28 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 focus-visible:ring-offset-2"
      aria-label={`${compound.name} — drag to reorder, or click to view`}
    >
      <BottleVisual compound={compound} />
    </button>
  );
}

export function CompoundBottleLabel({ compound }: { compound: Compound }) {
  return (
    <div className="w-24 shrink-0 px-1 text-center sm:w-28">
      <p className="truncate font-medium text-sm text-stone-800 leading-tight">
        {compound.name}
      </p>
      <p className="mt-0.5 truncate text-xs text-stone-500">{compound.dose}</p>
    </div>
  );
}
