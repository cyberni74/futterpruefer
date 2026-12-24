import Link from "next/link";
import { ArrowRight, BadgeCheck, Scale } from "lucide-react";
import { HeroSearch } from "@/components/hero-search";
import { FpImage } from "@/components/fp-image";
import { hyphenateCategory } from "@/lib/urls";
import type { getCategoryLeaders } from "@/lib/queries";

type Leaders = Awaited<ReturnType<typeof getCategoryLeaders>>;

const TRUST = [
  { Icon: BadgeCheck, text: "Methodik offengelegt" },
  { Icon: Scale, text: "Faktencheck der Werbeaussagen" },
] as const;

/** Wege zu den Grundlagen der Redaktion. */
const ABOUT = [
  { href: "/methodik", label: "Methodik" },
  { href: "/team", label: "Redaktion" },
  { href: "/methodik#unabhaengigkeit", label: "Finanzierung" },
] as const;

const HERO_IMAGE = "/brand/drei-hunde-auf-blumenwiese-hundefutter-test.webp";
const HERO_BLUR = "data:image/webp;base64,UklGRm4AAABXRUJQVlA4IGIAAAAQAgCdASoQAA8AA4BaJbACdAEDlcHWJyaAAP3b5BSpCK47dp0ys5as/s+tMydGvfARPOvIPbZiZGATVYYwwp5La/P/qLTIZTSCFshRT0M2s4duEL+Le1cvjzxkTzGda3AAAA==";
const HERO_ALT = "Drei Hunde sitzen auf einer Blumenwiese – Futtertests mit offengelegter Methodik für Hunde und Katzen";

const GROUPS = [
  { animal: "HUND", emoji: "🐕", title: "Für Hunde" },
  { animal: "KATZE", emoji: "🐈", title: "Für Katzen" },
] as const;

/** Einstieg der Startseite: Aussage, Suche, Wege nach Tierart. Funktioniert unabhängig vom Produkt des Monats. */
export function HomeHero({ leaders }: { leaders: Leaders }) {
  const total = leaders.reduce((n, l) => n + l.count, 0);
  return (
    <section aria-labelledby="home-h1" className="overflow-hidden rounded-2xl border border-border bg-bg-soft">
      <div className="grid items-center gap-6 px-5 pb-2 pt-6 md:grid-cols-[minmax(0,1fr)_minmax(0,21rem)] md:gap-10 md:px-10 md:pt-10">
        <div>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-brand-strong">
            {TRUST.map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-1.5"><Icon className="size-4" aria-hidden />{text}</li>
            ))}
          </ul>
          <h1 id="home-h1" className="mt-4 text-3xl font-extrabold leading-[1.12] text-balance md:text-4xl lg:text-[2.6rem]">Hunde- und Katzenfutter im Fachtest</h1>
          <p className="mt-4 max-w-xl text-lg text-muted">
            {total > 0 ? `${total} Futtersorten` : "Futtersorten"} geprüft nach einer offenen{" "}
            <Link href="/methodik" className="font-semibold text-brand underline">100-Punkte-Methodik</Link>: Rohstoffe, Schadstoffe, Nährstoffprofil, Deklaration und Preis-Leistung.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/tests" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-6 font-bold text-white hover:bg-accent-strong dark:text-black">Futtertest finden<ArrowRight className="size-4" aria-hidden /></Link>
            <Link href="/methodik" className="inline-flex min-h-12 items-center rounded-full border border-border bg-surface px-6 font-bold hover:border-brand hover:text-brand">So prüfen wir</Link>
          </div>
          <div className="mt-5 max-w-xl"><HeroSearch /></div>
          <ul aria-label="Über Futterprüfer" className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
            {ABOUT.map((a) => (
              <li key={a.href}><Link href={a.href} className="inline-flex min-h-9 items-center font-semibold text-brand underline underline-offset-4 hover:text-brand-strong">{a.label}</Link></li>
            ))}
          </ul>
        </div>
        <div className="relative aspect-[16/9] overflow-hidden rounded-xl md:aspect-[4/3]">
          <FpImage src={HERO_IMAGE} alt={HERO_ALT} blur={HERO_BLUR} sizes="(min-width:768px) 336px, calc(100vw - 40px)" priority frame="16/10" className="object-[50%_62%]" />
        </div>
      </div>

      <nav aria-label="Testkategorien" className="grid gap-3 px-5 pb-8 pt-6 sm:grid-cols-2 md:px-10 md:pb-10">
        {GROUPS.map((g) => {
          const cats = leaders.filter((l) => l.animal === g.animal);
          return (
            <div key={g.animal} className="rounded-xl border border-border bg-surface p-4">
              <p className="flex items-center gap-2 text-lg font-extrabold"><span aria-hidden className="text-2xl">{g.emoji}</span>{g.title}</p>
              <ul className="mt-3 grid gap-2">
                {cats.map((c) => (
                  <li key={c.id}>
                    <Link href={`/${c.slug}`} className="group flex min-h-12 items-center justify-between gap-2 rounded-xl bg-bg-soft px-3 sm:gap-3 sm:px-4 font-semibold transition duration-300 hover:-translate-y-0.5 hover:bg-brand-soft hover:text-brand-strong active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                      <span className="min-w-0 leading-tight">{hyphenateCategory(c.foodType === "ALLEIN" ? "Alleinfuttermittel" : "Ergänzungsfuttermittel")}</span>
                      <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-normal text-muted tabular-nums">
                        {c.count} {c.count === 1 ? "Test" : "Tests"}
                        <ArrowRight className="size-4 text-brand transition-transform group-hover:translate-x-0.5" aria-hidden />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </nav>
    </section>
  );
}
