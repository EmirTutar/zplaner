"use client";

import { usePathname } from "next/navigation";
import styles from "./page-enter.module.css";

export function PageEnter({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className={styles.enter}>
      {children}
    </div>
  );
}
