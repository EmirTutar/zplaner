export const agendaBookKinds = ["time", "topic"] as const;

export type AgendaBookKind = (typeof agendaBookKinds)[number];

export function isAgendaBookKind(value: string): value is AgendaBookKind {
  return (agendaBookKinds as readonly string[]).includes(value);
}
