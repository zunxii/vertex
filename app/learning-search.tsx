"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Icon } from "./design-system/icons";
import styles from "./home.module.css";

export function LearningSearch({
  initialQuery = "",
  className,
}: {
  initialQuery?: string;
  className?: string;
}) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [invalid, setInvalid] = useState(false);

  useEffect(() => {
    if (input.current && input.current.value !== initialQuery) {
      input.current.value = initialQuery;
    }
  }, [initialQuery]);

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
    const trimmed = input.current?.value.trim() ?? "";
    if (!trimmed) {
      setInvalid(true);
      input.current?.focus();
      return;
    }

    setInvalid(false);
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <form
      action="/search"
      method="get"
      className={`${styles.searchForm} ${className ?? ""}`}
      role="search"
      aria-label="Learning search"
      onSubmit={handleSubmit}
    >
      <div className={`vertex-field ${styles.searchField}`}>
        <Icon name="search" />
        <input
          ref={input}
          name="q"
          type="search"
          defaultValue={initialQuery}
          maxLength={200}
          aria-label="Ask anything about your learning"
          aria-keyshortcuts="Meta+K Control+K"
          placeholder="Ask anything about your learning..."
          onChange={() => setInvalid(false)}
        />
        <div className={styles.searchActions}>
          <button
            className={styles.shortcut}
            type="button"
            aria-label="Focus learning search"
            onClick={() => input.current?.focus()}
          >
            <kbd>⌘ K</kbd>
          </button>
          <button
            className={styles.submitButton}
            type="submit"
            aria-label="Search"
          >
            <Icon name="arrow" />
          </button>
        </div>
      </div>
      {invalid && (
        <p className={styles.searchStatus} role="status">
          Enter a topic or keyword to search.
        </p>
      )}
    </form>
  );
}
