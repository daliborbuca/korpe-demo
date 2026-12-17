const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Ljubljana",
});

export function formatAbandonedAt(iso: string): string {
  return DATE_FORMAT.format(Date.parse(iso));
}
