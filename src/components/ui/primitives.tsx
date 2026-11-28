import Link from "next/link";
import type { Tier } from "@/lib/content-types";

export function cn(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

type Variant = "primary" | "secondary" | "ghost" | "accent" | "signal" | "danger";
type Size = "sm" | "md" | "lg";

// Ink pills for primary actions, white pills with a hairline for secondary ones.
// Signal (gold under ink) is for the one thing to do next on a page, never more than one.
const VARIANT: Record<Variant, string> = {
  primary: "bg-ink text-bg hover:bg-ink/85 disabled:opacity-40",
  secondary: "bg-surface text-ink border border-line-strong hover:border-ink disabled:opacity-50",
  ghost: "text-ink-2 hover:bg-surface-2 hover:text-ink disabled:opacity-40",
  accent: "bg-signal text-signal-ink hover:brightness-[1.04] disabled:opacity-40",
  signal: "bg-signal text-signal-ink hover:brightness-[1.04] disabled:opacity-40",
  danger: "bg-surface text-bad border border-bad-line hover:bg-bad-soft",
};

const SIZE: Record<Size, string> = {
  sm: "h-8 px-3.5 text-[13.5px] gap-1.5",
  md: "h-10 px-5 text-[14.5px] gap-2",
  lg: "h-12 px-6 text-[15.5px] gap-2.5",
};

export function buttonClass(variant: Variant = "secondary", size: Size = "md", extra?: string) {
  return cn(
    "inline-flex select-none items-center justify-center whitespace-nowrap rounded-full font-semibold transition-[background-color,border-color,color,filter] duration-150 disabled:cursor-not-allowed",
    VARIANT[variant],
    SIZE[size],
    extra,
  );
}

export function Button({
  variant = "secondary",
  size = "md",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return <button type="button" className={buttonClass(variant, size, className)} {...props} />;
}

export function LinkButton({ href, variant = "secondary", size = "md", className, children, ...rest }: { href: string; variant?: Variant; size?: Size; className?: string; children: React.ReactNode } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  return (
    <Link href={href} className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </Link>
  );
}

export function Card({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("rounded-[var(--radius-lg)] border border-line bg-surface shadow-[var(--shadow-card)]", className)} {...rest}>
      {children}
    </div>
  );
}

export function ProgressBar({ value, className, tone = "ink", label }: { value: number; className?: string; tone?: "accent" | "good" | "ink" | "signal"; label?: string }) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  const fill = tone === "good" ? "bg-good-fill" : tone === "accent" ? "bg-accent" : tone === "signal" ? "bg-signal" : "bg-ink";
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-line", className)} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)} aria-label={label}>
      <div className={cn("h-full rounded-full transition-[width] duration-500 ease-out", fill)} style={{ width: `${pct}%` }} />
    </div>
  );
}

// Difficulty colors: green Core, yellow Competitive, purple Champion.
export const TIER_TILE: Record<Tier, string> = {
  core: "border-core-line bg-core-bg text-core-fg shadow-[0_2px_0_var(--core-line)]",
  competitive: "border-comp-line bg-comp-bg text-comp-fg shadow-[0_2px_0_var(--comp-line)]",
  champion: "border-champ-line bg-champ-bg text-champ-fg shadow-[0_2px_0_var(--champ-line)]",
};
const TIER_BAR: Record<Tier, string> = { core: "bg-core-fg", competitive: "bg-comp-fg", champion: "bg-champ-fg" };
const TIER_TEXT: Record<Tier, string> = { core: "text-core-fg", competitive: "text-comp-fg", champion: "text-champ-fg" };

// Difficulty as three small rising bars: one for core, two for competitive, three for champion.
export function TierBars({ tier, className }: { tier: Tier; className?: string }) {
  const n = tier === "core" ? 1 : tier === "competitive" ? 2 : 3;
  return (
    <span className={cn("inline-flex items-end gap-[2px]", className)} aria-label={`${tier} difficulty`} role="img">
      {[0, 1, 2].map((i) => (
        <span key={i} className={cn("w-[3px] rounded-[1px]", i < n ? TIER_BAR[tier] : "bg-line-strong")} style={{ height: 5 + i * 3 }} />
      ))}
    </span>
  );
}

export function TierLabel({ tier }: { tier: Tier }) {
  const label = tier === "core" ? "Core" : tier === "competitive" ? "Competitive" : "Champion";
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-[12.5px] font-semibold", TIER_TEXT[tier])}>
      <TierBars tier={tier} />
      {label}
    </span>
  );
}

/**
 * The brand's signature: the mark's rising line, drawn large on an ink plane and
 * running off its edge, with the gold point where the line is now. Once per page.
 */
export function RisingLine({ className }: { className?: string }) {
  return (
    <svg className={cn("pointer-events-none absolute", className)} viewBox="0 0 32 32" aria-hidden fill="none">
      <path d="M3.4 15.2 9.6 24.8 15.8 15.4 22 24.8 27.6 8.2" stroke="rgba(255,255,255,0.08)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="27.6" cy="8.2" r="1.5" fill="var(--signal)" />
    </svg>
  );
}

export function Divider({ className }: { className?: string }) {
  return <span aria-hidden className={cn("inline-block h-3.5 w-px bg-line-strong align-middle", className)} />;
}

export function PageHeader({ title, description, actions, eyebrow }: { title: string; description?: React.ReactNode; actions?: React.ReactNode; eyebrow?: React.ReactNode }) {
  return (
    <header className="mb-12 flex flex-wrap items-end justify-between gap-5">
      <div className="min-w-0">
        {eyebrow ? <div className="mb-3 text-[14px] font-medium text-ink-3">{eyebrow}</div> : null}
        <h1 className="text-[36px] font-bold leading-[1.02] text-ink sm:text-[48px]">{title}</h1>
        {description ? <p className="mt-4 max-w-[60ch] text-[16px] leading-relaxed text-ink-2">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

// A section heading with an optional quiet action on the right.
export function SectionTitle({ title, action, className }: { title: string; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mb-4 flex items-baseline justify-between gap-4", className)}>
      <h2 className="text-[22px] font-bold tracking-[-0.025em] text-ink">{title}</h2>
      {action ? <div className="shrink-0 text-[14px] font-medium text-ink-2">{action}</div> : null}
    </div>
  );
}

// Headline numbers side by side in one card, separated by space, not lines.
export function StatStrip({ stats, className }: { stats: { label: string; value: React.ReactNode; note?: React.ReactNode }[]; className?: string }) {
  return (
    <div className={cn("grid gap-x-8 gap-y-7 rounded-[var(--radius-lg)] border border-line bg-surface px-6 py-6 shadow-[var(--shadow-card)] sm:grid-cols-2", stats.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3", className)}>
      {stats.map((s) => (
        <div key={s.label} className="min-w-0">
          <p className="text-[13.5px] font-medium text-ink-3">{s.label}</p>
          <p className="tnum font-display mt-2 text-[34px] font-bold leading-none tracking-[-0.035em] text-ink">{s.value}</p>
          {s.note ? <p className="mt-2 text-[13px] leading-snug text-ink-3">{s.note}</p> : null}
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ title, body, action, icon }: { title: string; body?: React.ReactNode; action?: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <div className="rounded-[var(--radius-lg)] border border-line bg-surface px-6 py-12 text-center shadow-[var(--shadow-card)]">
      {icon ? <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink-2">{icon}</div> : null}
      <p className="font-display text-[20px] font-bold tracking-[-0.02em] text-ink">{title}</p>
      {body ? <p className="mx-auto mt-1.5 max-w-md text-[14.5px] leading-relaxed text-ink-2">{body}</p> : null}
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function Rich({ html, className, as: Tag = "div" }: { html: string; className?: string; as?: "div" | "span" }) {
  return <Tag className={cn("rich", className)} dangerouslySetInnerHTML={{ __html: html }} />;
}
