import styles from "./cheer-layer.module.css";

export function CheerLayer() {
  return (
    <div className={styles.layer} aria-hidden="true">
      <span className={styles.blob} data-blob="a" />
      <span className={styles.blob} data-blob="b" />
      <span className={styles.blob} data-blob="c" />
      <span className={styles.blob} data-blob="d" />
      <span className={styles.blob} data-blob="e" />
      <span className={styles.spark} data-spark="1" />
      <span className={styles.spark} data-spark="2" />
      <span className={styles.spark} data-spark="3" />
      <span className={styles.spark} data-spark="4" />
      <span className={styles.spark} data-spark="5" />
      <span className={styles.spark} data-spark="6" />
      <span className={styles.spark} data-spark="7" />
      <span className={styles.spark} data-spark="8" />
    </div>
  );
}
