import type { ReactNode } from "react";

export function AdminHeader({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-3xl text-primary sm:text-4xl">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </div>
  );
}

export function FilterPills<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { id: T; label: string; count: number }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={value === option.id}
          onClick={() => onChange(option.id)}
          className={
            value === option.id
              ? "rounded-full bg-primary px-3.5 py-1.5 text-sm font-semibold text-primary-foreground"
              : "rounded-full border bg-card px-3.5 py-1.5 text-sm font-semibold text-muted-foreground hover:border-primary hover:text-primary"
          }
        >
          {option.label} <span className="opacity-70">{option.count}</span>
        </button>
      ))}
    </div>
  );
}
