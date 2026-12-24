// @vitest-environment node
import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/auth", () => ({ auth: async () => ({ user: { id: "u1" } }) }));

async function post() {
  const { POST } = await import("./route");
  const png = await sharp({ create: { width: 900, height: 600, channels: 3, background: "#336699" } }).png().toBuffer();
  const form = new FormData();
  form.set("file", new File([new Uint8Array(png)], "a.png", { type: "image/png" }));
  form.set("name", "Test Bild");
  return POST(new Request("http://localhost/api/admin/upload", { method: "POST", body: form }));
}

const saved = { ...process.env };
beforeEach(() => {
  delete process.env.BLOB_READ_WRITE_TOKEN;
  delete process.env.IMAGE_STORE_LOCAL_DIR;
  delete process.env.VERCEL;
});
afterEach(() => {
  process.env = { ...saved };
  vi.unstubAllGlobals();
});

describe("POST /api/admin/upload ohne Bildspeicher", () => {
  it("scheitert eindeutig mit 503 und schreibt nirgends hin, auch nicht nach Supabase", async () => {
    process.env.SUPABASE_URL = "https://cotopvhmsqztjtdsdnoc.supabase.co";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "test-key";
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const res = await post();
    expect(res.status).toBe(503);
    expect((await res.json()).error).toMatch(/BLOB_READ_WRITE_TOKEN/);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
