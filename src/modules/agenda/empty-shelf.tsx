import { BookOpen } from "lucide-react";
import styles from "@/modules/agenda/agenda.module.css";

export function EmptyShelf({
  line,
  createLabel,
}: {
  line: string;
  createLabel: string;
}) {
  return (
    <div className="grid place-items-center px-2 py-10 text-center">
      <BookOpen size={36} aria-hidden="true" />
      <p className="mt-3 text-base">{line}</p>
      <a href="#create-book" className={`${styles.primary} mt-5 inline-flex`}>
        {createLabel}
      </a>
    </div>
  );
}
