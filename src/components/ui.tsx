import type { ReactNode } from "react";
import { SITE } from "@/site";

/** The app's mark: a pulse line on its green tile (the app's favicon). */
export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
      <rect width="32" height="32" rx="8" fill="#0f766e" />
      <path
        d="M5 18h5l3-8 5 14 3-8h6"
        fill="none"
        stroke="#fff"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <Mark />
      <span className="font-serif text-xl leading-none whitespace-nowrap">{SITE.name}</span>
    </span>
  );
}

/**
 * A screenshot of the app, framed like one of its cards. Every screenshot
 * shows the built-in example profile, whose results are all made up.
 */
export function Shot({
  name,
  alt,
  ratio,
  priority = false,
  sizes = "(min-width: 1024px) 720px, 100vw",
  className = "",
}: {
  /** The file stem in public/shots/, which holds -1200 and -2000 widths. */
  name: string;
  alt: string;
  /** Height over width at 1200px, so the frame holds its space while loading. */
  ratio: number;
  priority?: boolean;
  sizes?: string;
  className?: string;
}) {
  return (
    <div
      className={`overflow-hidden rounded-xl border border-line bg-surface shadow-[0_1px_2px_rgb(18_22_27/0.04),0_12px_32px_-12px_rgb(18_22_27/0.14)] ${className}`}
    >
      {/* biome-ignore lint/performance/noImgElement: a static export has no image optimiser; the WebP widths are made ahead of time */}
      <img
        src={`/shots/${name}-1200.webp`}
        srcSet={`/shots/${name}-1200.webp 1200w, /shots/${name}-2000.webp 2000w`}
        sizes={sizes}
        width={1200}
        height={Math.round(1200 * ratio)}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className="block h-auto w-full"
      />
    </div>
  );
}

/** A section heading: Instrument Serif at 400, never bold. */
export function Heading({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h2
      id={id}
      className="font-serif text-[2.25rem] leading-[1.05] tracking-[-0.02em] text-balance sm:text-5xl"
    >
      {children}
    </h2>
  );
}

export function Check() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      aria-hidden="true"
      className="mt-0.5 shrink-0 text-accent"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

const BUTTON =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-base font-medium transition-[filter,transform,background-color] duration-150 ease-out active:scale-[0.97]";

/** The primary button's classes, for links that aren't plain PrimaryButtons (the download button). */
export const PRIMARY = `${BUTTON} bg-accent text-white hover:brightness-110 active:brightness-95`;

export function PrimaryButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className={PRIMARY}>
      {children}
    </a>
  );
}

export function SecondaryButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className={`${BUTTON} border border-line-strong bg-surface text-ink hover:bg-sunken`}>
      {children}
    </a>
  );
}

/** GitHub's mark, for links to the repository. */
export function GitHubIcon({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden="true" fill="currentColor" className="shrink-0">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

/** A link in running text. */
export const LINK = "text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent";

/** A link card to another tool or guide. */
export function LinkCard({ href, title, children, meta }: { href: string; title: string; children?: ReactNode; meta?: string }) {
  return (
    <a
      href={href}
      className="group flex h-full flex-col rounded-xl border border-line bg-surface p-5 transition-[transform,border-color,box-shadow] duration-150 hover:-translate-y-px hover:border-line-strong hover:shadow-sm"
    >
      {meta && <span className="label text-ink-2">{meta}</span>}
      <span className={`font-serif text-2xl leading-tight ${meta ? "mt-2" : ""}`}>{title}</span>
      {children && <span className="mt-2 leading-relaxed text-ink-2">{children}</span>}
      <span className="mt-auto pt-4 font-medium text-accent">
        Open <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-0.5">→</span>
      </span>
    </a>
  );
}
