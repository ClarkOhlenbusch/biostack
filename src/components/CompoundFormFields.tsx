import type { CompoundFormData, ShelfOption } from "@/lib/compoundForm";
import { ADMIN_TYPE_LABELS, ADMIN_TYPES } from "@/lib/types";
import { CompoundArt } from "@/components/CompoundArt";

interface CompoundFormFieldsProps {
  form: CompoundFormData;
  onChange: (form: CompoundFormData) => void;
  shelfOptions: ShelfOption[];
}

export function CompoundFormFields({
  form,
  onChange,
  shelfOptions,
}: CompoundFormFieldsProps) {
  function setField<K extends keyof CompoundFormData>(
    key: K,
    value: CompoundFormData[K]
  ) {
    onChange({ ...form, [key]: value });
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-stone-400">
          How it&apos;s taken
        </label>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {ADMIN_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setField("adminType", type)}
              className={`flex flex-col items-center gap-1 rounded-xl border px-1 pt-2 pb-2.5 text-[11px] leading-tight transition ${
                form.adminType === type
                  ? "border-sage-400 bg-sage-50 text-sage-800"
                  : "border-stone-200 text-stone-600 hover:border-stone-300"
              }`}
            >
              <CompoundArt type={type} size={44} className="text-stone-700" />
              {ADMIN_TYPE_LABELS[type]}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-stone-400">
          Shelf
        </label>
        <select
          value={form.shelfId}
          onChange={(e) => setField("shelfId", e.target.value)}
          className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-3.5 py-2.5 text-sm text-stone-800 focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200"
        >
          {shelfOptions.map((option) => (
            <option key={option.id} value={option.id} disabled={option.disabled}>
              {option.name} ({option.count}/{option.capacity})
              {option.disabled ? " — full" : ""}
            </option>
          ))}
        </select>
      </div>

      <Field
        label="Compound name"
        value={form.name}
        onChange={(v) => setField("name", v)}
        placeholder="e.g. BPC-157"
        required
      />
      <div className="grid grid-cols-2 gap-3">
        <Field
          label="Dose"
          value={form.dose}
          onChange={(v) => setField("dose", v)}
          placeholder="250 mcg"
          required
        />
        <Field
          label="Frequency"
          value={form.frequency}
          onChange={(v) => setField("frequency", v)}
          placeholder="Daily AM"
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field
          label="Total volume"
          value={form.totalVolume}
          onChange={(v) => setField("totalVolume", v)}
          placeholder="5 ml left"
        />
        <Field
          label="Source"
          value={form.source}
          onChange={(v) => setField("source", v)}
          placeholder="Vendor or URL"
        />
      </div>
      <Field
        label="Notes"
        value={form.notes}
        onChange={(v) => setField("notes", v)}
        placeholder="Optional details"
      />
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-stone-400">
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-3.5 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200"
      />
    </div>
  );
}
