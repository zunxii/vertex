"use client";

import { useState, type ReactNode } from "react";
import { Icon } from "../../design-system/icons";
import styles from "./course.module.css";

export function RemainingModules({ count, children }: { count: number; children: ReactNode }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <div id="remaining-modules" hidden={!expanded}>{children}</div>
      <div className={styles.showAll}>
        <button
          type="button"
          className="vertex-button vertex-button--secondary"
          aria-expanded={expanded}
          aria-controls="remaining-modules"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Show fewer modules" : `Show all ${count} modules`} <Icon name="down" />
        </button>
      </div>
    </>
  );
}
