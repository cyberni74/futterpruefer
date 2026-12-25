import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ReviewListing } from "@/components/review-listing";
import { parseFilters } from "@/lib/filters";
import { getCategories, getHubCounts } from "@/lib/queries";
import { HubIntro } from "@/components/hub-intro";
import { HubRechnerLinks } from "@/components/hub-rechner-links";
import { testsCopy } from "@/lib/hub-copy";

export async function generateMetadata(): Promise<Metadata> {
  const copy = testsCopy(await getHubCounts());
  return {
    title: copy.title,
    description: copy.description,
    alternates: { canonical: "/tests" },
  };
}

export default async function TestsPage({ searchParams }: PageProps<"/tests">) {
  const [sp, categories, counts] = await Promise.all([searchParams, getCategories(), getHubCounts()]);
  const copy = testsCopy(counts);
  return (
    <div className="mx-auto max-w-6xl px-4">
      <Breadcrumbs items={[{ label: "Tests", href: "/tests" }]} />
      <h1 className="mt-4 text-3xl font-extrabold md:text-5xl">{copy.h1}</h1>
      <HubIntro paragraphs={copy.intro} />
      <HubRechnerLinks scope="alle" />
      <nav aria-label="Kategorien" className="my-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {categories.map((c) => (
          <Link key={c.id} href={`/${c.slug}`} className="flex min-h-16 min-w-0 flex-col justify-center rounded-xl border border-border bg-surface p-4 hover:border-brand">
            <span className="font-bold leading-tight break-words hyphens-auto">{c.name}</span>
          </Link>
        ))}
      </nav>
      <ReviewListing basePath="/tests" filters={parseFilters(sp)} showAnimal />
    </div>
  );
}
