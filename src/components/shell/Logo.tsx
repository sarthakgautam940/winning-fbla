import Link from "next/link";

// The mark: a W drawn as one line that ends higher than it starts, capped by a
// gold point, like the latest value on a rising chart. Two colors: ink and gold.
export function LogoMark({ size = 28, light }: { size?: number; light?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <path d="M3.4 15.2 9.6 24.8 15.8 15.4 22 24.8 27.6 8.2" fill="none" stroke={light ? "#ffffff" : "var(--ink)"} strokeWidth="3.7" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="27.6" cy="8.2" r="3.6" fill="var(--gold)" />
    </svg>
  );
}

// The wordmark: the display face, tightened, beside the mark. Light on the ink plane.
export function Logo({ href = "/home", light }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-2.5 rounded-[12px] px-2 py-1" aria-label="Winning FBLA home">
      <LogoMark light={light} />
      <span className="leading-none">
        <span className={`font-display block text-[18px] font-bold tracking-[-0.045em] ${light ? "text-white" : "text-ink"}`}>Winning FBLA</span>
        <span className={`mt-1 block text-[12px] font-medium ${light ? "text-on-plane-2" : "text-ink-3"}`}>Data Science &amp; AI</span>
      </span>
    </Link>
  );
}
