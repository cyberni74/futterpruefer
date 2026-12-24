/** Eingebaute Werkzeuge in Blogartikeln, zugeordnet über den Slug. Der Artikeltext in der Datenbank bleibt unverändert. */
export const BLOG_TOOLS = {
  "trockenmasse-berechnen-nass-trockenfutter": "trockenmasse-vergleich",
} as const;

export type BlogTool = (typeof BLOG_TOOLS)[keyof typeof BLOG_TOOLS];

export function blogToolFor(slug: string): BlogTool | null {
  return Object.prototype.hasOwnProperty.call(BLOG_TOOLS, slug) ? BLOG_TOOLS[slug as keyof typeof BLOG_TOOLS] : null;
}
