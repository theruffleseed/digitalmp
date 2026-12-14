import type { ReactNode } from "react";
import { Icon } from "./icons";

export function primaryButton(extra = "") {
  return `flex min-h-14 w-full items-center justify-center gap-3 rounded-none bg-primary px-5 text-lg font-bold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary ${extra}`;
}

export function secondaryButton(extra = "") {
  return `flex min-h-14 w-full items-center justify-center gap-3 rounded-none border-2 border-primary bg-surface px-5 text-lg font-bold text-primary transition-colors hover:bg-[#E7F1F5] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary ${extra}`;
}

export function quietButton(extra = "") {
  return `flex min-h-12 w-full items-center justify-center gap-2 rounded-none px-4 text-base font-semibold text-primary underline decoration-2 underline-offset-4 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary ${extra}`;
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-none border border-line bg-surface ${className}`}>
      {children}
    </div>
  );
}

export function ProgressBar({
  value,
  max,
  label,
}: {
  value: number;
  max: number;
  label: string;
}) {
  const percent = Math.min(100, Math.round((value / max) * 100));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(value, max)}
      className="h-3 w-full overflow-hidden bg-[#E5E7EB]"
    >
      <div
        className="h-full bg-support transition-[width] duration-300"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

export function StepDots({
  current,
  total = 4,
}: {
  current: number;
  total?: number;
}) {
  return (
    <div className="flex items-center gap-2" aria-hidden="true">
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={`h-2.5 flex-1 ${
            index < current ? "bg-primary" : "bg-[#D1D5DB]"
          }`}
        />
      ))}
    </div>
  );
}

export function StepTracker({
  current,
  labels,
}: {
  current: 1 | 2 | 3 | 4;
  labels: [string, string, string, string];
}) {
  return (
    <ol className="space-y-0">
      {labels.map((label, index) => {
        const step = (index + 1) as 1 | 2 | 3 | 4;
        const done = step < current;
        const active = step === current;
        return (
          <li key={label} className="relative flex gap-4 pb-5 last:pb-0">
            {index < labels.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute left-[19px] top-10 h-[calc(100%-2.5rem)] w-0.5 ${
                  done ? "bg-success" : "bg-[#D1D5DB]"
                }`}
              />
            )}
            <span
              className={`relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border-2 text-base font-bold ${
                done
                  ? "border-success bg-success text-white"
                  : active
                    ? "border-primary bg-primary text-white"
                    : "border-[#D1D5DB] bg-surface text-muted"
              }`}
            >
              {done ? <Icon name="check" size={22} /> : step}
            </span>
            <span
              className={`pt-2 text-lg leading-snug ${
                active ? "font-bold text-ink" : done ? "font-semibold text-ink" : "text-muted"
              }`}
            >
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
