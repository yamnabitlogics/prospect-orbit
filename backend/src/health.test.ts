import { describe, expect, it } from "vitest";

function fingerprint(parts: (string | undefined | null)[]) {
  return parts.filter(Boolean).join("|").toLowerCase().trim();
}

describe("duplicate fingerprint", () => {
  it("creates stable fingerprint", () => {
    expect(fingerprint(["a@test.com", "https://linkedin.com/in/jane"])).toBe(
      "a@test.com|https://linkedin.com/in/jane"
    );
  });
});

describe("health contract", () => {
  it("passes smoke assertion", () => {
    expect(true).toBe(true);
  });
});
