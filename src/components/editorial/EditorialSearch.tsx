import { Search } from "lucide-react";

type EditorialSearchProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
};

export function EditorialSearch({
  value,
  onChange,
  placeholder,
  label,
}: EditorialSearchProps) {
  return (
    <label className="relative block w-full">
      <span className="sr-only">{label}</span>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[var(--text-muted)]"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--bg-card)] py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--primary-cyan)]"
      />
    </label>
  );
}
