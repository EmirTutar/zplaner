import "server-only";

import { db } from "@/db/client";
import { files } from "@/db/schema";
import { assertUpload } from "@/modules/files/limits";

export async function saveFile(input: {
  householdId: string;
  ownerId: string;
  mime: string;
  bytes: Buffer;
}): Promise<{ id: string }> {
  assertUpload({ mime: input.mime, byteSize: input.bytes.byteLength });
  const [row] = await db
    .insert(files)
    .values({
      householdId: input.householdId,
      ownerId: input.ownerId,
      mime: input.mime,
      byteSize: input.bytes.byteLength,
      bytes: input.bytes,
    })
    .returning({ id: files.id });
  return { id: row.id };
}
