"use client";

import { useState } from "react";

export function InviteButton({
  createInvite,
}: {
  createInvite: () => Promise<string>;
}) {
  const [link, setLink] = useState<string | null>(null);

  return (
    <div className="space-y-2">
      <button
        type="button"
        className="rounded-full bg-[var(--accent)] px-4 py-1.5 text-sm text-white"
        onClick={async () => {
          setLink(await createInvite());
        }}
      >
        Create invite link
      </button>
      {link ? <p className="break-all text-sm">{link}</p> : null}
    </div>
  );
}
