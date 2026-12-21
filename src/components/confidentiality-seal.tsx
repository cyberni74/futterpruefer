import Link from "next/link";

const SEAL_SRC = "/brand/siegel-betriebsgeheimnisse.webp";
const SEAL_ALT = "Siegel von Futterprüfer.de: Betriebsgeheimnisse geschützt, Rezepturen bleiben vertraulich";

type Heading = "h2" | "h3" | "h4";

export function ConfidentialitySeal({
  heading = "h2",
  loading = "lazy",
  className = "",
  link,
}: {
  heading?: Heading;
  loading?: "lazy" | "eager";
  className?: string;
  link?: { href: string; label: string };
}) {
  const Title = heading;
  return (
    <article aria-labelledby="betriebsgeheimnisse-titel" className={`flex flex-col items-center gap-5 rounded-2xl border border-border bg-surface p-5 text-left shadow-card sm:flex-row sm:items-center ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- vorab optimiertes WebP, Bild-Optimizer ist aus */}
      <img
        src={SEAL_SRC}
        alt={SEAL_ALT}
        width={720}
        height={720}
        loading={loading}
        decoding={loading === "lazy" ? "async" : undefined}
        className="block h-auto w-36 shrink-0 sm:w-44"
      />
      <div className="min-w-0 w-full">
        <Title id="betriebsgeheimnisse-titel" className="text-lg font-extrabold text-balance">Betriebsgeheimnisse bleiben geschützt</Title>
        <div className="mt-2 space-y-2 text-[1.0625rem] leading-relaxed">
          <p>Hersteller können der Redaktion detaillierte Rezepturen, genaue Mengenanteile oder vertrauliche Produktunterlagen direkt übermitteln.</p>
          <p><strong>Betriebsgeheimnisse und vertrauliche Rezepturdetails veröffentlichen wir nicht.</strong> Wir respektieren die jahrelange Entwicklungsarbeit hinter einem Produkt.</p>
          <p>Geprüfte Transparenz, die uns vertraulich vorliegt, werten wir im Kriterium „Deklaration &amp; Transparenz“ positiv. Die vertraulichen Angaben selbst erscheinen nicht im Test.</p>
        </div>
        {link ? (
          <p className="mt-3">
            <Link href={link.href} className="font-semibold text-brand underline decoration-[1.5px] underline-offset-4 hover:text-brand-strong">{link.label}</Link>
          </p>
        ) : null}
      </div>
    </article>
  );
}
