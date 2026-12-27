export function isLocalHost(host: string | null | undefined): boolean {
  if (!host) {
    return false;
  }
  const hostname = host.trim().toLowerCase().replace(/:\d+$/, "");
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "[::1]" ||
    hostname === "::1"
  );
}

export function allowLocalAuthSkip(
  host: string | null | undefined,
  nodeEnv: string | undefined = process.env.NODE_ENV,
): boolean {
  return nodeEnv !== "production" && isLocalHost(host);
}
