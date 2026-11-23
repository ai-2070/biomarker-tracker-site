import type { ReactNode } from "react";
import { citationHref } from "@/lib/markers";
import type { Citation } from "@/lib/norms";
import { SITE } from "@/site";
import { SITE_URL } from "@/site-url";
import { Footer, Header, WRAP } from "./sections";
import { LINK, LinkCard, PrimaryButton, SecondaryButton } from "./ui";

export { LinkCard };

/* The calculators' and marker guides' frame: the landing page's header and
   footer around a narrower page, with breadcrumbs and structured data. */

export type Crumb = [label: string, href: string];

export const at = (path: string) => new URL(path, SITE_URL).href;

export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD built from this site's own data; "<" is escaped
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function breadcrumbLd(crumbs: Crumb[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [["Home", "/"] as Crumb, ...crumbs].map(([name, href], i) => ({ "@type": "ListItem", position: i + 1, name, item: at(href) })),
  };
}

export function SubPage({ crumbs, ld, children }: { crumbs: Crumb[]; ld: Record<string, unknown>[]; children: ReactNode }) {
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [...ld, breadcrumbLd(crumbs)] }} />
      <Header />
      <main className="pb-8">
        <div className={WRAP}>
          <nav aria-label="Breadcrumb" className="pt-6 text-sm text-ink-2">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <li>
                <a href="/" className="hover:text-ink">
                  Home
                </a>
              </li>
              {crumbs.map(([label, href], i) => (
                <li key={href} className="flex items-center gap-2">
                  <span aria-hidden="true">/</span>
                  {i === crumbs.length - 1 ? (
                    <span aria-current="page" className="text-ink">
                      {label}
                    </span>
                  ) : (
                    <a href={href} className="hover:text-ink">
                      {label}
                    </a>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        </div>
        {children}
      </main>
      <Footer />
    </>
  );
}

/** The page's h1 and its opening paragraph. */
export function Intro({ title, children, aside }: { title: ReactNode; children: ReactNode; aside?: ReactNode }) {
  return (
    <div className={`${WRAP} grid gap-6 pt-8 pb-10 sm:pt-12 sm:pb-14 lg:grid-cols-12 lg:gap-10`}>
      <div className="lg:col-span-8">
        <h1 className="font-serif text-[2.75rem] leading-[1.02] tracking-[-0.025em] text-balance sm:text-6xl">{title}</h1>
        <div className="mt-6 max-w-3xl space-y-4 text-lg leading-relaxed text-ink-2">{children}</div>
      </div>
      {aside && <div className="lg:col-span-4 lg:pt-3">{aside}</div>}
    </div>
  );
}

/** A section of a guide: a serif h2 on the left at lg, the text on the right. */
export function Block({ id, title, children }: { id?: string; title: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-title` : undefined} className={`${WRAP} grid gap-4 border-t border-line py-10 sm:py-14 lg:grid-cols-12 lg:gap-10`}>
      <h2 id={id ? `${id}-title` : undefined} className="font-serif text-3xl leading-tight text-balance sm:text-4xl lg:col-span-4">
        {title}
      </h2>
      <div className="min-w-0 lg:col-span-8">{children}</div>
    </section>
  );
}

/** Text in a guide: readable measure, the page's grey for running text. */
export function Prose({ children }: { children: ReactNode }) {
  return <div className="max-w-3xl space-y-4 text-[17px] leading-relaxed text-ink-2 [&_strong]:font-medium [&_strong]:text-ink">{children}</div>;
}

/** A bulleted list in a guide. */
export function Bullets({ items }: { items: ReactNode[] }) {
  return (
    <ul className="max-w-3xl space-y-2.5 text-[17px] leading-relaxed text-ink-2">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3">
          <span aria-hidden="true" className="mt-[0.7em] size-1.5 shrink-0 rounded-full bg-accent" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** Numbered steps (how to do a test). */
export function Steps({ items }: { items: string[] }) {
  return (
    <ol className="max-w-3xl space-y-3 text-[17px] leading-relaxed text-ink-2">
      {items.map((item, i) => (
        <li key={i} className="flex gap-4">
          <span className="figure mt-0.5 w-6 shrink-0 text-right text-2xl text-accent">{i + 1}</span>
          <span>{item}</span>
        </li>
      ))}
    </ol>
  );
}

const STUDY: Record<string, string> = {
  "meta-analysis": "Meta-analysis",
  "systematic-review": "Systematic review",
  rct: "Randomised trial",
  review: "Review",
  observational: "Observational",
  guideline: "Guideline",
};

export function Sources({ items }: { items: Citation[] }) {
  return (
    <ol className="max-w-3xl space-y-3">
      {items.map((c) => {
        const href = citationHref(c);
        return (
          <li key={c.pmid ?? c.doi ?? c.title} className="leading-relaxed [overflow-wrap:anywhere]">
            {href ? (
              <a href={href} className={LINK}>
                {c.title}
              </a>
            ) : (
              c.title
            )}
            <span className="block text-sm text-ink-2">
              {[c.year, c.studyType && (STUDY[c.studyType] ?? c.studyType), c.n && `${c.n.toLocaleString("en-US")} people`, c.pmid && `PMID ${c.pmid}`]
                .filter(Boolean)
                .join(" · ")}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** The product, offered once at the end of every tool page. */
export function AppBand({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-labelledby="app-band-title" className={`${WRAP} py-10 sm:py-14`}>
      <div className="grid gap-6 rounded-2xl bg-accent-soft p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-8">
          <h2 id="app-band-title" className="font-serif text-3xl leading-tight text-balance sm:text-4xl">
            {title}
          </h2>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-2">{children}</p>
        </div>
        <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
          <PrimaryButton href="/#download">Download the app</PrimaryButton>
          <SecondaryButton href={SITE.demo}>Try it in your browser</SecondaryButton>
        </div>
      </div>
    </section>
  );
}

/** The footer's line, said again where a result is shown. */
export function NotAdvice() {
  return (
    <p className="text-sm leading-relaxed text-ink-2">
      Not medical advice, and not a diagnosis. A result outside a range can have many harmless causes; talk to your doctor about any result that worries you.
    </p>
  );
}

export type QA = { q: string; a: string };

/** FAQPage structured data from a page's questions; keep answers plain text. */
export const faqLd = (path: string, faq: QA[]) => ({
  "@type": "FAQPage",
  "@id": at(`${path}#faq`),
  mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

export function FaqList({ items }: { items: QA[] }) {
  return (
    <div className="max-w-3xl">
      {items.map((f) => (
        <div key={f.q} className="border-b border-line py-5 first:pt-0">
          <h3 className="text-lg font-medium">{f.q}</h3>
          <p className="mt-2 leading-relaxed text-ink-2">{f.a}</p>
        </div>
      ))}
    </div>
  );
}

/** Three other calculators, at the end of a tool page. */
export function MoreTools({ tools, title = "More calculators" }: { tools: { href: string; title: string; what: string; meta: string }[]; title?: string }) {
  return (
    <section aria-labelledby="more-title" className={`${WRAP} pb-10`}>
      <h2 id="more-title" className="font-serif text-3xl">
        {title}
      </h2>
      <ul className="mt-6 grid gap-3 md:grid-cols-3">
        {tools.map((t) => (
          <li key={t.href}>
            <LinkCard href={t.href} title={t.title} meta={t.meta}>
              {t.what}
            </LinkCard>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The free web app's ld+json for one calculator. */
export const calculatorLd = (path: string, name: string, description: string, citation: string) => ({
  "@type": "WebApplication",
  "@id": at(`${path}#app`),
  name,
  url: at(path),
  description,
  applicationCategory: "HealthApplication",
  operatingSystem: "Any (web browser)",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  publisher: { "@id": `${SITE.maker.url}/#organization` },
  citation,
});
