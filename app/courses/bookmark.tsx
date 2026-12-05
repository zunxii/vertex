"use client";

import { useState } from "react";
import { Icon } from "../design-system/icons";

export function Bookmark({ className, iconOnly = false }: { className: string; iconOnly?: boolean }) {
  const [bookmarked, setBookmarked] = useState(false);

  return (
    <button
      type="button"
      className={`vertex-button vertex-button--secondary ${className}`}
      aria-label={iconOnly ? "Bookmark" : undefined}
      aria-pressed={bookmarked}
      onClick={() => setBookmarked((value) => !value)}
    >
      <Icon name="bookmark" solid={bookmarked} />{!iconOnly && "Bookmark"}
    </button>
  );
}
