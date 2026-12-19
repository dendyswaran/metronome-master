import type { CSSProperties, ReactNode } from "react";

/* ---------- Icons (drawn, one stroke system) ---------- */

export type IconName =
  | "play"
  | "stop"
  | "prev"
  | "next"
  | "plus"
  | "minus"
  | "edit"
  | "trash"
  | "copy"
  | "check"
  | "x"
  | "chevron-left"
  | "chevron-right"
  | "chevron-up"
  | "chevron-down"
  | "gear"
  | "notes"
  | "list"
  | "volume"
  | "download"
  | "upload"
  | "zap"
  | "tap"
  | "lock"
  | "refresh"
  | "grip"
  | "flag"
  | "sun";

const PATHS: Record<Exclude<IconName, "play" | "stop" | "gear" | "grip">, ReactNode> = {
  prev: (
    <>
      <path d="M19 20 9 12l10-8v16Z" fill="currentColor" stroke="none" />
      <path d="M5 5v14" />
    </>
  ),
  next: (
    <>
      <path d="m5 4 10 8-10 8V4Z" fill="currentColor" stroke="none" />
      <path d="M19 5v14" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14M5 12h14" />
    </>
  ),
  minus: <path d="M5 12h14" />,
  edit: <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3Z" />,
  trash: (
    <>
      <path d="M3 6h18" />
      <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
    </>
  ),
  copy: (
    <>
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </>
  ),
  check: <path d="M20 6 9 17l-5-5" />,
  x: (
    <>
      <path d="M18 6 6 18M6 6l12 12" />
    </>
  ),
  "chevron-left": <path d="m15 18-6-6 6-6" />,
  "chevron-right": <path d="m9 18 6-6-6-6" />,
  "chevron-up": <path d="m18 15-6-6-6 6" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  notes: (
    <>
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </>
  ),
  list: (
    <>
      <path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01" />
    </>
  ),
  volume: (
    <>
      <path d="M11 5 6 9H3v6h3l5 4V5Z" fill="currentColor" stroke="none" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7M18.6 5.4a9 9 0 0 1 0 13.2" />
    </>
  ),
  download: (
    <>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="m7 10 5 5 5-5M12 15V3" />
    </>
  ),
  upload: (
    <>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="m17 8-5-5-5 5M12 3v12" />
    </>
  ),
  zap: <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z" fill="currentColor" stroke="none" />,
  tap: (
    <>
      <circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="7.5" strokeDasharray="3 3.2" />
    </>
  ),
  lock: (
    <>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </>
  ),
  refresh: (
    <>
      <path d="M21 12a9 9 0 1 1-2.64-6.36" />
      <path d="M21 3v6h-6" />
    </>
  ),
  flag: (
    <>
      <path d="M4 22V4c4-2 8 2 12 0v10c-4 2-8-2-12 0" />
      <path d="M4 22h16" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
};

export function Icon({
  name,
  size = 22,
  className,
  filled = false,
}: {
  name: IconName;
  size?: number;
  className?: string;
  filled?: boolean;
}) {
  if (name === "play") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path d="M7 4.5v15l13-7.5-13-7.5Z" fill="currentColor" />
      </svg>
    );
  }
  if (name === "stop") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
        <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" />
      </svg>
    );
  }
  if (name === "gear") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        className={className}
        aria-hidden="true"
      >
        <line x1="4" y1="6" x2="20" y2="6" />
        <line x1="4" y1="12" x2="20" y2="12" />
        <line x1="4" y1="18" x2="20" y2="18" />
        <circle cx="9" cy="6" r="2.1" fill="var(--color-ground, #0e0d0b)" />
        <circle cx="15" cy="12" r="2.1" fill="var(--color-ground, #0e0d0b)" />
        <circle cx="7" cy="18" r="2.1" fill="var(--color-ground, #0e0d0b)" />
      </svg>
    );
  }
  if (name === "grip") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        {[7, 12, 17].map((y) =>
          [9, 15].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" />),
        )}
      </svg>
    );
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  );
}

/* ---------- Controls ---------- */

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-8 w-13 shrink-0 rounded-full border transition-colors ${
        checked ? "border-amber bg-amber/25" : "border-rule2 bg-panel2"
      }`}
      style={{ width: 52 }}
    >
      <span
        className={`absolute top-1/2 h-6 w-6 -translate-y-1/2 rounded-full transition-all ${
          checked ? "left-[24px] bg-amber" : "left-[2px] bg-faint"
        }`}
      />
    </button>
  );
}

export function SegControl<T extends string | number>({
  options,
  value,
  onChange,
  ariaLabel,
  size = "md",
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  ariaLabel: string;
  size?: "md" | "lg";
}) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className="flex overflow-hidden rounded-xl border border-rule bg-panel"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={`flex-1 border-rule font-semibold whitespace-nowrap transition-colors first:border-l-0 border-l ${
              size === "lg" ? "min-h-12 px-3 text-[15px]" : "min-h-11 px-2.5 text-sm"
            } ${active ? "bg-amber text-[#171203]" : "text-dim hover:text-ink hover:bg-panel2"}`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function rangeFillStyle(value: number, min: number, max: number): CSSProperties {
  const pct = max === min ? 0 : ((value - min) / (max - min)) * 100;
  return { "--fill": `${pct}%` } as CSSProperties;
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <span className="font-mono text-[11px] font-bold tracking-[0.18em] text-faint uppercase">{label}</span>
        {hint ? <span className="text-xs text-faint">{hint}</span> : null}
      </div>
      {children}
    </div>
  );
}

export function IconButton({
  icon,
  label,
  onClick,
  danger,
  size = 22,
  className = "",
}: {
  icon: IconName;
  label: string;
  onClick: () => void;
  danger?: boolean;
  size?: number;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`grid min-h-11 min-w-11 place-items-center rounded-lg border border-transparent transition-colors ${
        danger ? "text-red hover:border-red/40 hover:bg-red/10" : "text-dim hover:border-rule hover:bg-panel2 hover:text-ink"
      } ${className}`}
    >
      <Icon name={icon} size={size} />
    </button>
  );
}

export function Stamp({ children, tone = "amber" }: { children: ReactNode; tone?: "amber" | "red" }) {
  return (
    <span
      className={`anim-stamp inline-block rounded-[4px] border-2 px-2 py-0.5 font-mono text-[11px] font-extrabold tracking-[0.22em] uppercase ${
        tone === "amber" ? "border-amber text-amber" : "border-red text-red"
      }`}
    >
      {children}
    </span>
  );
}
