"use client";

import { useState } from "react";
import glass from "@/components/glass/glass.module.css";

export function InviteButton({
  createInvite,
  label,
}: {
  createInvite: () => Promise<string>;
  label: string;
}) {
  const [link, setLink] = useState<string | null>(null);

  return (
    <div className="space-y-2">
      <button
        type="button"
        className={glass.btnPrimary}
        onClick={async () => {
          setLink(await createInvite());
        }}
      >
        {label}
      </button>
      {link ? <p className="break-all text-sm">{link}</p> : null}
    </div>
  );
}
