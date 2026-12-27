export function isInviteOpen(input: {
  expiresAt: Date;
  revokedAt: Date | null;
  acceptedAt: Date | null;
  now: Date;
}): boolean {
  if (input.revokedAt || input.acceptedAt) {
    return false;
  }
  return input.expiresAt.getTime() > input.now.getTime();
}
