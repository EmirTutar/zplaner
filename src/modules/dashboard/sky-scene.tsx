import type { Daypart } from "@/modules/dashboard/daypart";
import styles from "@/modules/dashboard/dashboard.module.css";

export function SkyScene({ daypart }: { daypart: Daypart }) {
  return (
    <div className={styles.sky} data-daypart={daypart} aria-hidden="true">
      <span className={styles.haze} />
      <span className={styles.orb} />
      <span className={styles.ray} />
      <span className={styles.cloud} data-cloud="a" />
      <span className={styles.cloud} data-cloud="b" />
      <span className={styles.cloud} data-cloud="c" />
      <span className={styles.star} data-star="a" />
      <span className={styles.star} data-star="b" />
      <span className={styles.star} data-star="c" />
      <span className={styles.star} data-star="d" />
      <span className={styles.bird} data-bird="a" />
      <span className={styles.bird} data-bird="b" />
      <svg className={styles.land} viewBox="0 0 960 240" preserveAspectRatio="none">
        <path
          className={styles.ridgeBack}
          d="M0 148 C 90 108, 170 168, 260 132 C 350 96, 430 150, 530 118 C 640 82, 740 146, 840 120 C 900 104, 940 128, 960 118 L 960 240 L 0 240 Z"
        />
        <path
          className={styles.ridgeFront}
          d="M0 176 C 120 142, 210 198, 320 164 C 430 130, 520 188, 640 156 C 760 124, 850 178, 960 150 L 960 240 L 0 240 Z"
        />
        <g className={styles.trees}>
          <path d="M118 188 L132 148 L146 188 Z" />
          <path d="M128 196 L146 146 L164 196 Z" />
          <path d="M790 184 L806 140 L822 184 Z" />
          <path d="M804 194 L824 138 L844 194 Z" />
        </g>
      </svg>
    </div>
  );
}
