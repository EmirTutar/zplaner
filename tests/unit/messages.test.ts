import { describe, expect, it } from "vitest";
import de from "@/i18n/messages/de.json";
import en from "@/i18n/messages/en.json";
import tr from "@/i18n/messages/tr.json";

const keys = [
  "dashboard",
  "agenda",
  "notes",
  "calendar",
  "vision",
  "search",
  "settings",
] as const;

describe("messages", () => {
  it("keeps nav keys in every locale", () => {
    for (const catalogue of [en, de, tr]) {
      for (const key of keys) {
        expect(catalogue.nav[key]).toBeTruthy();
      }
    }
  });

  it("keeps daypart greetings in every locale", () => {
    for (const catalogue of [en, de, tr]) {
      expect(catalogue.dashboard.morning).toBeTruthy();
      expect(catalogue.dashboard.afternoon).toBeTruthy();
      expect(catalogue.dashboard.evening).toBeTruthy();
      expect(catalogue.dashboard.night).toBeTruthy();
      expect(catalogue.dashboard.lead).toBeTruthy();
    }
  });

  it("keeps motion controls in every locale", () => {
    for (const catalogue of [en, de, tr]) {
      expect(catalogue.motion.label).toBeTruthy();
      expect(catalogue.motion.pause).toBeTruthy();
      expect(catalogue.motion.play).toBeTruthy();
    }
  });
});
