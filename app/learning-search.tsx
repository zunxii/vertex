"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Icon } from "./design-system/icons";
import styles from "./home.module.css";

export function LearningSearch() {
  const input = useRef<HTMLInputElement>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        input.current?.focus();
      }
    }

    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(Boolean(input.current?.value.trim()));
  }

  return (
    <form className={styles.searchForm} role="search" aria-label="Learning search" onSubmit={handleSubmit}>
      <div className={`vertex-field ${styles.searchField}`}>
        <Icon name="search" />
        <input
          ref={input}
          type="search"
          aria-label="Ask anything about your learning"
          aria-keyshortcuts="Meta+K Control+K"
          placeholder="Ask anything about your learning..."
          onChange={() => setSubmitted(false)}
        />
        <button
          className={styles.shortcut}
          type="button"
          aria-label="Focus learning search"
          onClick={() => input.current?.focus()}
        >
          <kbd>⌘ K</kbd>
        </button>
      </div>
      <p className={styles.searchStatus} role="status">
        {submitted ? "Lesson search is coming soon. You can browse the courses below." : ""}
      </p>
    </form>
  );
}
