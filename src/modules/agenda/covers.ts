export const agendaBookCovers = ["teal", "sand", "ink", "rose"] as const;

export type AgendaBookCover = (typeof agendaBookCovers)[number];

export function isAgendaBookCover(value: string): value is AgendaBookCover {
  return (agendaBookCovers as readonly string[]).includes(value);
}
