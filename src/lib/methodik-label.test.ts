import { describe, expect, it } from "vitest";
import { methodikLabel } from "./methodik-label";

describe("methodikLabel", () => {
  it("nennt die Version nur bei ausdrücklich 1 oder 2", () => {
    expect(methodikLabel("1")).toBe("Methodik Version 1");
    expect(methodikLabel("2")).toBe("Methodik Version 2");
    expect(methodikLabel(" 2 ")).toBe("Methodik Version 2");
  });
  it("bleibt bei leer, fehlend oder unbekannt neutral", () => {
    for (const v of ["", "  ", null, undefined, "3", "v2", "0"]) expect(methodikLabel(v)).toBe("unserer Methodik");
  });
});
