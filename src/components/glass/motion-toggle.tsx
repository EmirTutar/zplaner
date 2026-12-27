"use client";

import { Pause, Play } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useSyncExternalStore } from "react";
import glass from "./glass.module.css";

const storageKey = "zplaner-motion";
const changeEvent = "zplaner-motion";

function applyMotion(off: boolean) {
  if (off) {
    document.documentElement.dataset.motion = "off";
    return;
  }
  delete document.documentElement.dataset.motion;
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(changeEvent, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(changeEvent, onStoreChange);
  };
}

function getSnapshot() {
  return window.localStorage.getItem(storageKey) === "off";
}

function getServerSnapshot() {
  return false;
}

export function MotionToggle({ variant = "icon" }: { variant?: "icon" | "row" }) {
  const t = useTranslations("motion");
  const off = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    applyMotion(off);
  }, [off]);

  function toggle() {
    const next = !off;
    window.localStorage.setItem(storageKey, next ? "off" : "on");
    applyMotion(next);
    window.dispatchEvent(new Event(changeEvent));
  }

  const action = off ? t("play") : t("pause");

  if (variant === "row") {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm">{t("label")}</span>
        <button
          type="button"
          className={glass.btnPrimary}
          onClick={toggle}
          aria-pressed={off}
        >
          {action}
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      className={`${glass.btnIcon} ${glass.motion}`}
      onClick={toggle}
      title={action}
      aria-label={action}
      aria-pressed={off}
    >
      {off ? <Play size={18} /> : <Pause size={18} />}
    </button>
  );
}
