import type { ParameterValue } from "node-ical";

export function icalText(value: ParameterValue | undefined): string {
  if (value == null) {
    return "";
  }
  if (typeof value === "string") {
    return value;
  }
  return value.val;
}
