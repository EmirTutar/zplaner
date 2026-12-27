import { NextResponse } from "next/server";
import { requireUser } from "@/modules/auth/session";
import { getReadableFile } from "@/modules/files/read";

export async function GET(
  _request: Request,
  context: { params: Promise<{ fileId: string }> },
) {
  const user = await requireUser();
  const { fileId } = await context.params;
  const file = await getReadableFile(user, fileId);
  if (!file) {
    return new NextResponse("Not found", { status: 404 });
  }

  return new NextResponse(new Uint8Array(file.bytes), {
    headers: {
      "Content-Type": file.mime,
      "Content-Length": String(file.byteSize),
      "Cache-Control": "private, max-age=3600",
    },
  });
}
