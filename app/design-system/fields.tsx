"use client";

import { useEffect, useRef } from "react";
import { Icon } from "./icons";
import styles from "./dashboard.module.css";

export function FieldExamples() {
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        search.current?.focus();
      }
    }

    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  return (
    <div className={styles.fields}>
      <label htmlFor="design-search">Search / Text Input</label>
      <div className={`vertex-field vertex-field--specimen ${styles.search}`}>
        <Icon name="search" />
        <input id="design-search" ref={search} type="search" placeholder="Search anything..." aria-keyshortcuts="Meta+K Control+K" />
        <kbd aria-hidden="true">⌘ K</kbd>
      </div>
      <label htmlFor="design-sort">Select</label>
      <div className={`vertex-field vertex-field--specimen ${styles.select}`}>
        <select id="design-sort" defaultValue="relevant">
          <option value="relevant">Most Relevant</option>
          <option value="newest">Newest</option>
        </select>
        <Icon name="down" />
      </div>
    </div>
  );
}
