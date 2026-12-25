import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { blogCardSelect, getHubCounts, publishedWhere } from "@/lib/queries";
import { HubIntro } from "@/components/hub-intro";
import { HubRechnerLinks } from "@/components/hub-rechner-links";
import { blogCopy } from "@/lib/hub-copy";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { BlogCard } from "@/components/blog-card";

export const revalidate = 3600;
export async function generateMetadata(): Promise<Metadata> {
  const copy = blogCopy((await getHubCounts()).posts);
  return { title: copy.title, description: copy.description, alternates: { canonical: "/blog" } };
}

export default async function BlogPage() {
  const copy = blogCopy((await getHubCounts()).posts);
  const posts = await prisma.blogPost.findMany({ where: publishedWhere(), orderBy: { publishedAt: "desc" }, select: blogCardSelect, take: 100 });
  return (
    <div className="mx-auto max-w-6xl px-4">
      <Breadcrumbs items={[{ label: "Fachblog", href: "/blog" }]} />
      <h1 className="mt-4 text-3xl font-extrabold md:text-5xl">{copy.h1}</h1>
      <HubIntro paragraphs={copy.intro} />
      <HubRechnerLinks scope="alle" />
      {posts.length === 0 ? (
        <p className="text-muted">Noch keine Artikel veröffentlicht.</p>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => <li key={p.id}><BlogCard post={p} as="h2" /></li>)}
        </ul>
      )}
    </div>
  );
}
