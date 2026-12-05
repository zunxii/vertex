import type { ReactNode } from "react";
import { SiteHeader } from "./site-header";
import styles from "./home.module.css";

export function VertexFrame({ children, coursesCurrent }: { children: ReactNode; coursesCurrent?: boolean }) {
  return (
    <div className={styles.canvas}>
      <div className={styles.frame}>
        <div className={styles.decoration} aria-hidden="true">
          <div className={styles.topWave} />
          <div className={styles.topOverlap} />
          <div className={styles.bottomLeft} />
          <div className={styles.bottomRight} />
        </div>
        <SiteHeader coursesCurrent={coursesCurrent} />
        {children}
      </div>
    </div>
  );
}
