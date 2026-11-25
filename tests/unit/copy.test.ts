import { describe, expect, it } from "vitest";
import { copyText } from "../../src/client/copy";

describe("copyText", () => {
  it("resolves copied when the write succeeds, and passes the text through", async () => {
    let got = "";
    const clip = { writeText: async (s: string) => void (got = s) };
    expect(await copyText("a\nb", clip)).toBe("copied");
    expect(got).toBe("a\nb");
  });
  it("resolves failed when the write rejects", async () => {
    expect(await copyText("x", { writeText: () => Promise.reject(new Error("denied")) })).toBe("failed");
  });
  it("resolves failed when writeText throws synchronously", async () => {
    const clip = {
      writeText: (): Promise<void> => {
        throw new Error("nope");
      },
    };
    expect(await copyText("x", clip)).toBe("failed");
  });
  it("resolves failed when there is no clipboard", async () => {
    expect(await copyText("x", undefined)).toBe("failed");
  });
});
