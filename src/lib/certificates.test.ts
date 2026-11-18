import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { certifications, trainings } from "@/lib/certificates";

describe("certificate evidence", () => {
  const localCredentials = [...certifications, ...trainings].filter(
    ({ evidenceUrl }) => evidenceUrl.startsWith("/certificates/"),
  );

  it.each(localCredentials)("ships the evidence for $name", ({ evidenceUrl }) => {
    const file = new URL(`../../public${evidenceUrl}`, import.meta.url);
    expect(existsSync(file), evidenceUrl).toBe(true);
  });
});
