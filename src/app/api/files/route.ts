import { NextResponse } from "next/server";
import { requireUser } from "@/modules/auth/session";
import { assertUpload } from "@/modules/files/limits";
import { saveFile } from "@/modules/files/upload";

export async function POST(request: Request) {
  const user = await requireUser();
  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "missing-file" }, { status: 400 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  try {
    assertUpload({ mime: file.type, byteSize: bytes.byteLength });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload rejected";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const saved = await saveFile({
    householdId: user.householdId,
    ownerId: user.id,
    mime: file.type,
    bytes,
  });

  return NextResponse.json({ id: saved.id });
}
