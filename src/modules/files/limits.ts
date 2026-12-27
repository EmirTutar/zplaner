export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

export function assertUpload(input: { mime: string; byteSize: number }): void {
  if (input.byteSize > MAX_UPLOAD_BYTES) {
    throw new Error("File is larger than 2 MB");
  }
  if (!ALLOWED_IMAGE_TYPES.includes(input.mime as (typeof ALLOWED_IMAGE_TYPES)[number])) {
    throw new Error("File type is not allowed");
  }
}
