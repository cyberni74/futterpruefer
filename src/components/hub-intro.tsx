import Link from "next/link";
import type { HubParagraph } from "@/lib/hub-copy";

/** Redaktionelle Einleitung eines Hubs: Absätze mit Textlinks. */
export function HubIntro({ paragraphs }: { paragraphs: HubParagraph[] }) {
  return (
    <div className="mb-8 mt-3 max-w-3xl space-y-3 text-lg text-muted">
      {paragraphs.map((p, i) => (
        <p key={i}>
          {p.map((s, j) =>
            typeof s === "string" ? s : <Link key={j} href={s.href} className="font-semibold text-brand underline underline-offset-2">{s.text}</Link>,
          )}
        </p>
      ))}
    </div>
  );
}
