export type Visibility = "private" | "household";

type AccessInput = {
  userId: string;
  ownerId: string;
  visibility: Visibility;
  memberIds: string[];
};

export function canReadContent(input: AccessInput): boolean {
  if (!input.memberIds.includes(input.userId)) {
    return false;
  }
  if (input.visibility === "household") {
    return true;
  }
  return input.userId === input.ownerId;
}

export function canEditContent(input: AccessInput): boolean {
  return canReadContent(input);
}
