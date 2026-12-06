"use client";

import { useSyncExternalStore } from "react";
import { DOWNLOADS, type Os } from "@/site";

/*
 * The hero's download button, named for the visitor's computer. The static
 * HTML says "Download the app" and points at the download section; in the
 * browser it becomes "Download for Windows" (or Android) and the file itself. A Mac
 * can't tell a page whether its chip is Apple or Intel, so Mac visitors go to
 * the section to choose. Nothing is stored or sent.
 */

/** Every desktop browser names its system in the user agent: "Windows NT", "Macintosh", "X11; Linux". */
function detect(): Os | undefined {
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) return "android";
  if (/iPhone|iPad|iPod|Mobile/i.test(ua)) return undefined;
  if (/Windows/i.test(ua)) return "windows";
  if (/Macintosh|Mac OS X/i.test(ua)) return "mac";
  if (/Linux|X11|CrOS/i.test(ua)) return /CrOS/i.test(ua) ? undefined : "linux";
  return undefined;
}

const noop = () => () => {};

export function DownloadButton({ className }: { className: string }) {
  const os = useSyncExternalStore(noop, detect, () => undefined);
  const card = DOWNLOADS.find((d) => d.os === os);
  // Straight to the file only where one file fits everyone on that system.
  const direct = os === "windows" || os === "android" ? card?.files[0].href : undefined;
  return (
    <a href={direct ?? "#download"} className={className}>
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19.5h14" />
      </svg>
      {card ? `Download for ${card.name === "macOS" ? "Mac" : card.name}` : "Download the app"}
    </a>
  );
}
