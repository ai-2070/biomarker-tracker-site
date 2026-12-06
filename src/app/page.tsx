import {
  Android,
  Brain,
  Calculators,
  Doctor,
  Download,
  FAQ,
  Faq,
  Features,
  Figures,
  Footer,
  Header,
  Hero,
  Methods,
  More,
  Privacy,
  ThenAndNow,
  TryIt,
  Why,
} from "@/components/sections";
import { DOWNLOADS, RELEASE, RELEASE_PAGE, SITE } from "@/site";
import { SITE_URL } from "@/site-url";

const at = (path: string) => new URL(path, SITE_URL).href;

/* Structured data for search engines: what the product is, who makes it, where
   its code lives, and the FAQ. Only facts the page already states; no ratings,
   review counts or download numbers, because there are none to report. */
const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE.maker.url}/#organization`,
      name: SITE.maker.name,
      url: SITE.maker.url,
      sameAs: ["https://github.com/ai-2070"],
    },
    {
      "@type": "WebSite",
      "@id": at("/#website"),
      url: SITE_URL.href,
      name: SITE.name,
      description: SITE.description,
      inLanguage: "en",
      publisher: { "@id": `${SITE.maker.url}/#organization` },
    },
    {
      "@type": "SoftwareApplication",
      "@id": at("/#app"),
      name: SITE.name,
      url: SITE_URL.href,
      description: SITE.description,
      applicationCategory: "HealthApplication",
      applicationSubCategory: "Blood test and biomarker tracker",
      operatingSystem: "Windows 10 or 11, macOS 12 or later, Linux, web browser",
      softwareVersion: RELEASE.version,
      datePublished: RELEASE.date,
      releaseNotes: RELEASE_PAGE,
      downloadUrl: DOWNLOADS.flatMap((d) => d.files.map((f) => f.href)),
      installUrl: at("/#download"),
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      license: "https://opensource.org/license/mit",
      author: { "@id": `${SITE.maker.url}/#organization` },
      sameAs: [SITE.repo],
      screenshot: ["dashboard", "marker", "biological-age", "habit-experiment", "calendar"].map((n) => at(`/shots/${n}-1200.webp`)),
      featureList: [
        "Track blood test results from any lab over years, in one unit per marker",
        "Read lab report PDFs in English, German, Hungarian, French, Spanish and Italian",
        "Biological age with PhenoAge (Levine et al., 2018), heart age and fitness age",
        "Today's protocols and habits to tick off, with a calendar of what you kept to",
        "Before-and-after comparisons against normal test-to-test variation",
        "Try one change: a guided self-experiment with evidence-graded options",
        "Import many lab reports at once, with one review per blood test",
        "Import from Apple Health, Garmin, Oura, Whoop, Fitbit, Withings and more",
        "Plain-language explanations of 81 markers with sources",
        "Research pages for 60 foods, 64 supplements and 14 lifestyle topics",
        "A printable report and questions for your doctor",
        "Local-first: no account, no cloud, no telemetry",
      ],
    },
    {
      "@type": "SoftwareSourceCode",
      "@id": at("/#code"),
      name: SITE.name,
      codeRepository: SITE.repo,
      programmingLanguage: ["TypeScript", "Rust"],
      license: "https://opensource.org/license/mit",
      targetProduct: { "@id": at("/#app") },
    },
    {
      "@type": "FAQPage",
      "@id": at("/#faq"),
      mainEntity: FAQ.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD built from constants on this page; "<" is escaped
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c") }}
      />
      <Header />
      <main>
        <Hero />
        <Why />
        <Figures />
        <Features />
        <Brain />
        <ThenAndNow />
        <Doctor />
        <More />
        <Android />
        <TryIt />
        <Privacy />
        <Methods />
        <Calculators />
        <Download />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
