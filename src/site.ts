/**
 * Everything about the product that the page says in more than one place.
 */
export const SITE = {
  /** A working name, as in the product's own PRODUCT.md. */
  name: "Biomarker Tracker",
  headline: "Your bloodwork, over the years, explained.",
  /** The page title: what people search for first, the name second. */
  title: "Biomarker Tracker: free blood test tracker with biological age",
  /** The meta description: keep it under about 160 characters. */
  description:
    "Track years of blood test results in one chart, see your biological age (PhenoAge) and read what every marker means, with sources. Free, open source, private.",
  repo: "https://github.com/ai-2070/biomarker-tracker",
  /** The licence named in the product's package.json. */
  license: "MIT",
  /**
   * The online demo: the app's static page at a pinned release, opened on
   * the example profile (github.com/ai-2070/biomarker-tracker-demo, its own
   * Vercel project). Everything a visitor adds stays in their browser.
   */
  demo: "https://demo.biomarkers.ai2070.net",
  /** The studio behind it. */
  maker: { name: "AI 2070", url: "https://ai2070.net" },
} as const;

/**
 * The release the download buttons point at. The installers' names carry the
 * version, so on each release change `version` and `date` (and the file names
 * below, if the build renames them); every button follows.
 */
export const RELEASE = {
  version: "1.2.0",
  date: "2026-12-06",
} as const;

const tag = `v${RELEASE.version}`;
const file = (name: string) => `${SITE.repo}/releases/download/${tag}/Biomarker.Tracker_${RELEASE.version}_${name}`;

/** The release's page on GitHub: notes, every file and the update signatures. */
export const RELEASE_PAGE = `${SITE.repo}/releases/tag/${tag}`;

export type Os = "windows" | "mac" | "linux" | "android";

/**
 * The Android app's file keeps one name in every release, so this link and the QR code
 * (public/android-apk-qr.svg, the same one the app's Devices page shows) always give the newest.
 */
export const ANDROID_APK = `${SITE.repo}/releases/latest/download/biomarker-tracker-android.apk`;

/**
 * One card per system, the files in the order the release notes recommend
 * them. `.tar.gz`, `.sig` and `latest.json` are for the updater, not people.
 */
export const DOWNLOADS: { os: Os; name: string; needs: string; files: { label: string; detail: string; href: string }[]; tip?: string }[] = [
  {
    os: "windows",
    name: "Windows",
    needs: "Windows 10 or 11, 64-bit",
    files: [
      { label: "Download for Windows", detail: "Installer (.exe)", href: file("x64-setup.exe") },
      { label: "MSI package", detail: "For IT departments (.msi)", href: file("x64_en-US.msi") },
    ],
  },
  {
    os: "mac",
    name: "macOS",
    needs: "macOS 12 or later",
    files: [
      { label: "Mac with Apple chip", detail: "M1 or later (.dmg)", href: file("aarch64.dmg") },
      { label: "Mac with Intel chip", detail: "(.dmg)", href: file("x64.dmg") },
    ],
    tip: "Not sure which Mac you have? Apple menu → About This Mac: “Chip: Apple M…” means Apple chip.",
  },
  {
    os: "linux",
    name: "Linux",
    needs: "64-bit (x86-64)",
    files: [
      { label: "Ubuntu, Debian", detail: "Package (.deb)", href: file("amd64.deb") },
      { label: "Other distributions", detail: "AppImage", href: file("amd64.AppImage") },
    ],
  },
  {
    os: "android",
    name: "Android",
    needs: "Android 9 or newer, 64-bit",
    files: [{ label: "Download for Android", detail: "App (.apk), not on Google Play", href: ANDROID_APK }],
    tip: "Open the downloaded file and allow installing from your browser when Android asks. New versions install over it and keep your data.",
  },
];

/** A file in the product repository, for linking to the code behind a claim. */
export const inRepo = (path: string) => `${SITE.repo}/blob/main/${path}`;
