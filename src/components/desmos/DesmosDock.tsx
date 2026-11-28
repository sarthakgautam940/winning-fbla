"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { clampFrac, DOCK_MAX, DOCK_MIN, setDockWidth, toggleDock, useDock } from "@/lib/desmos-dock";

// Desmos's public API key, the same one its own embed examples use.
const SRC = "https://www.desmos.com/api/v1.11/calculator.js?apiKey=dcb31709b452b1cf9dc26972add0fda6";

type DesmosCalc = { resize: () => void; destroy: () => void };
declare global {
  interface Window {
    Desmos?: { GraphingCalculator: (el: HTMLElement, opts?: Record<string, unknown>) => DesmosCalc };
  }
}

let scriptPromise: Promise<void> | null = null;
function loadScript(): Promise<void> {
  if (window.Desmos) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = SRC;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        scriptPromise = null;
        reject(new Error("Desmos failed to load"));
      };
      document.head.appendChild(s);
    });
  }
  return scriptPromise;
}

/**
 * The dock, mounted once for the whole app so the graph survives moving between
 * questions and pages. On wide screens it sits beside the content (which makes
 * room through --dock-w) and its left edge drags from 25 to 70 percent of the
 * window; on narrow screens it covers the page.
 */
export function DesmosDock() {
  const { open, frac } = useDock();
  const host = useRef<HTMLDivElement>(null);
  const calc = useRef<DesmosCalc | null>(null);
  const [error, setError] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);
  const [wide, setWide] = useState(false);
  const width = drag ?? frac;

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // Content beside the dock makes room for it.
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--dock-w", open && wide ? `${width * 100}vw` : "0px");
    return () => root.style.setProperty("--dock-w", "0px");
  }, [open, wide, width]);

  // Build the calculator the first time it opens, then keep it.
  useEffect(() => {
    if (!open || calc.current) return;
    let cancelled = false;
    loadScript()
      .then(() => {
        if (cancelled || !host.current || !window.Desmos || calc.current) return;
        calc.current = window.Desmos.GraphingCalculator(host.current, {
          keypad: true,
          expressionsCollapsed: false,
          settingsMenu: true,
          zoomButtons: true,
          border: false,
          invertedColors: true,
        });
      })
      .catch(() => setError(true));
    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const ro = new ResizeObserver(() => calc.current?.resize());
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && e.shiftKey && toggleDock(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const startDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const handle = e.currentTarget;
    handle.setPointerCapture(e.pointerId);
    document.body.classList.add("dock-resizing");
    let last = width;
    const move = (ev: PointerEvent) => {
      const w = window.innerWidth;
      // the content keeps at least 400px
      last = Math.min(clampFrac((w - ev.clientX) / w), Math.max(DOCK_MIN, (w - 400) / w));
      setDrag(last);
    };
    const end = () => {
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", end);
      handle.removeEventListener("pointercancel", end);
      document.body.classList.remove("dock-resizing");
      setDockWidth(last);
      setDrag(null);
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
  };

  return (
    <aside
      aria-label="Desmos graphing calculator"
      className="desmos-dock fixed inset-y-0 right-0 z-[45] flex flex-col"
      style={{ display: open ? "flex" : "none", width: wide ? `${width * 100}vw` : "100vw" }}
    >
      {wide ? (
        <div
          className="dock-handle"
          role="separator"
          aria-orientation="vertical"
          aria-label="Drag to resize the calculator"
          aria-valuemin={DOCK_MIN * 100}
          aria-valuemax={DOCK_MAX * 100}
          aria-valuenow={Math.round(width * 100)}
          tabIndex={0}
          title="Drag to resize. Double-click to reset."
          onPointerDown={startDrag}
          onDoubleClick={() => setDockWidth(0.4)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              setDockWidth(frac + (e.key === "ArrowLeft" ? 0.03 : -0.03));
            }
          }}
        />
      ) : null}
      <div className="flex h-12 shrink-0 items-center justify-between px-4">
        <span className="font-display text-[15px] font-semibold tracking-[-0.01em] text-white">Desmos</span>
        <button type="button" onClick={() => toggleDock(false)} className="flex h-8 w-8 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white" aria-label="Close the calculator">
          <X size={17} />
        </button>
      </div>
      <div className="relative min-h-0 flex-1">
        <div ref={host} className="absolute inset-0" />
        {error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-8 text-center text-[14px] text-white/70">
            <p>Desmos could not load. Check the connection, or open it in a new tab.</p>
            <a href="https://www.desmos.com/calculator" target="_blank" rel="noreferrer" className="font-semibold text-white underline underline-offset-4">
              desmos.com/calculator
            </a>
          </div>
        ) : null}
      </div>
    </aside>
  );
}

/** The button that opens and closes the dock. */
export function DesmosButton({ className, label = true }: { className?: string; label?: boolean }) {
  const { open } = useDock();
  return (
    <button
      type="button"
      onClick={() => toggleDock()}
      aria-pressed={open}
      title={open ? "Close Desmos" : "Open Desmos"}
      className={className ?? "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink aria-pressed:bg-ink aria-pressed:text-bg"}
    >
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
        <path d="M3 20h18M4 20V4" />
        <path d="M6 17c3-9 5-9 7-4s4 5 7-5" />
      </svg>
      {label ? "Desmos" : null}
    </button>
  );
}
