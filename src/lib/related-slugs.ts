/** Von Hand gewählte „Ähnliche Tests“ aus layoutData.aehnlicheTests (Slugs), auch bei klassischen Tests. Nur gültige Slugs, höchstens 6. */
export function aehnlicheSlugs(layoutData: unknown): string[] {
  const d = layoutData && typeof layoutData === "object" && !Array.isArray(layoutData) ? (layoutData as Record<string, unknown>) : {};
  return (Array.isArray(d.aehnlicheTests) ? d.aehnlicheTests : []).filter((s): s is string => typeof s === "string" && /^[a-z0-9][a-z0-9-]*$/.test(s)).slice(0, 6);
}
