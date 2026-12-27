import { BookOpen } from "lucide-react";
import glass from "@/components/glass/glass.module.css";

export function EmptyShelf({
  line,
  createLabel,
}: {
  line: string;
  createLabel: string;
}) {
  return (
    <div className="grid place-items-center px-2 py-10 text-center">
      <span className={glass.iconMark}>
        <BookOpen size={20} aria-hidden="true" />
      </span>
      <p className="mt-3 text-base">{line}</p>
      <a href="#create-book" className={`${glass.btnPrimary} mt-5`}>
        {createLabel}
      </a>
    </div>
  );
}
