"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useMemo, useState } from "react";
import { Icon } from "../design-system/icons";
import { LearningSearch } from "../learning-search";
import type { SearchEvent, SearchResponse, SearchResult } from "./contract";
import styles from "./search.module.css";

type SortMode = "relevance" | "title";

type SearchState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; data: SearchResponse }
  | { status: "error" };

function formatTimestamp(seconds: number) {
  const total = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const remainingSeconds = total % 60;
  const pad = (value: number) => String(value).padStart(2, "0");

  return hours > 0
    ? `${hours}:${pad(minutes)}:${pad(remainingSeconds)}`
    : `${pad(minutes)}:${pad(remainingSeconds)}`;
}

function moduleLabel(lessonNumber: string) {
  const modulePart = lessonNumber.split(".")[0];
  return modulePart ? `Module ${modulePart}` : "Module";
}

async function readSearchStream(
  response: Response,
  signal: AbortSignal,
  onEvent: (event: SearchEvent) => void,
) {
  if (!response.body) {
    throw new Error("Search stream body unavailable.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (!signal.aborted) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        onEvent(JSON.parse(trimmed) as SearchEvent);
      }
    }

    const tail = (buffer + decoder.decode()).trim();
    if (tail && !signal.aborted) {
      onEvent(JSON.parse(tail) as SearchEvent);
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
}

export function SearchResults({ initialQuery }: { initialQuery: string }) {
  const sortId = useId();
  const [sort, setSort] = useState<SortMode>("relevance");
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<SearchState>(
    initialQuery ? { status: "loading" } : { status: "idle" },
  );

  useEffect(() => {
    if (!initialQuery) return;

    const controller = new AbortController();

    async function run() {
      try {
        const response = await fetch("/api/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: initialQuery }),
          signal: controller.signal,
        });

        if (!response.ok) {
          setState({ status: "error" });
          return;
        }

        let receivedResult = false;
        await readSearchStream(response, controller.signal, (event) => {
          if (controller.signal.aborted) return;
          if (event.type === "loading") {
            setState({ status: "loading" });
          } else if (event.type === "results") {
            receivedResult = true;
            setState({ status: "ready", data: event.data });
          } else if (event.type === "error") {
            receivedResult = true;
            setState({ status: "error" });
          }
        });

        if (!receivedResult && !controller.signal.aborted) {
          setState({ status: "error" });
        }
      } catch {
        if (!controller.signal.aborted) {
          setState({ status: "error" });
        }
      }
    }

    void run();
    return () => controller.abort();
  }, [initialQuery, attempt]);

  const sortedResults = useMemo(() => {
    if (state.status !== "ready") return [];
    if (sort === "relevance") return state.data.results;
    return [...state.data.results].sort((a, b) => {
      const byTitle = a.title.localeCompare(b.title);
      if (byTitle !== 0) return byTitle;
      return a.kind === b.kind ? 0 : a.kind === "video" ? -1 : 1;
    });
  }, [state, sort]);

  const subtitle = (() => {
    if (!initialQuery) {
      return "Enter keywords or ask a plain-English question to find matching courses and lessons.";
    }
    if (state.status === "loading") {
      return "Searching courses and lessons…";
    }
    if (state.status === "error") {
      return "We could not complete your search right now.";
    }
    if (state.status === "ready") {
      const { results, courseCount } = state.data;
      if (results.length === 0) {
        return "No matching lessons or videos were found.";
      }
      return `Found ${results.length} ${results.length === 1 ? "result" : "results"} across ${courseCount} ${courseCount === 1 ? "course" : "courses"}`;
    }
    return "";
  })();

  return (
    <>
      <section className={styles.hero} aria-labelledby="search-results-title">
        <p className={styles.eyebrow}>Search Results</p>
        <h1 id="search-results-title">
          {initialQuery ? (
            <>
              Results for <span className={styles.queryAccent}>“{initialQuery}”</span>
            </>
          ) : (
            "Search your learning"
          )}
        </h1>
        <p className={styles.subtitle}>{subtitle}</p>
        <LearningSearch initialQuery={initialQuery} className={styles.searchBar} />
      </section>

      <section className={styles.resultsWrap} aria-label="Matching courses and lessons">
        {state.status === "idle" && (
          <div className={styles.stateCard}>
            <h2>What would you like to learn?</h2>
            <p>
              Search across all published Vertex courses, modules, lesson notes, and key concepts, or browse the full catalog.
            </p>
            <div className={styles.stateActions}>
              <Link href="/courses" className={`vertex-button vertex-button--primary ${styles.browseButton}`}>
                Browse all courses <Icon name="arrow" />
              </Link>
            </div>
          </div>
        )}

        {state.status === "loading" && (
          <div role="status" aria-live="polite">
            <span className={styles.srOnly}>Searching courses and lessons for {initialQuery}</span>
            <div className={styles.skeletonList} aria-hidden="true">
              {[0, 1, 2].map((item) => (
                <div className={styles.skeletonCard} key={item}>
                  <div className={styles.skeletonMedia} />
                  <div className={styles.skeletonLines}>
                    <div className={`${styles.skeletonLine} ${styles.skeletonLineShort}`} />
                    <div className={`${styles.skeletonLine} ${styles.skeletonLineWide}`} />
                    <div className={styles.skeletonLine} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {state.status === "error" && (
          <div className={styles.stateCard} role="alert">
            <h2>Search is temporarily unavailable</h2>
            <p>
              Please try your search again, or browse our published course catalog directly.
            </p>
            <div className={styles.stateActions}>
              <button
                type="button"
                className="vertex-button vertex-button--secondary"
                onClick={() => {
                  setState({ status: "loading" });
                  setAttempt((count) => count + 1);
                }}
              >
                Try again
              </button>
              <Link href="/courses" className={`vertex-button vertex-button--primary ${styles.browseButton}`}>
                Browse all courses <Icon name="arrow" />
              </Link>
            </div>
          </div>
        )}

        {state.status === "ready" && state.data.results.length === 0 && (
          <div className={styles.stateCard} role="status">
            <h2>No results found for “{initialQuery}”</h2>
            <p>
              Try shorter or different keywords, or explore all available courses in the catalog.
            </p>
            <div className={styles.stateActions}>
              {state.data.source === "keyword" && (
                <span className={styles.sourceBadge}>Keyword results</span>
              )}
              <Link href="/courses" className={`vertex-button vertex-button--primary ${styles.browseButton}`}>
                Browse all courses <Icon name="arrow" />
              </Link>
            </div>
          </div>
        )}

        {state.status === "ready" && state.data.results.length > 0 && (
          <>
            <div className={styles.toolbar}>
              <div className={styles.countGroup}>
                <p className={styles.resultCount} role="status">
                  {sortedResults.length} {sortedResults.length === 1 ? "result" : "results"}
                </p>
                {state.data.source === "keyword" && (
                  <span
                    className={styles.sourceBadge}
                    title="Showing direct published Sanity keyword matches."
                  >
                    Keyword results
                  </span>
                )}
              </div>

              <div className={styles.sortControl}>
                <label htmlFor={sortId} className={styles.srOnly}>
                  Sort results
                </label>
                <select
                  id={sortId}
                  value={sort}
                  onChange={(event) => setSort(event.target.value as SortMode)}
                >
                  <option value="relevance">Most Relevant</option>
                  <option value="title">Lesson Title</option>
                </select>
                <Icon name="down" />
              </div>
            </div>

            <ul className={styles.list}>
              {sortedResults.map((result) => (
                <li key={result.id}>
                  <SearchResultCard result={result} />
                </li>
              ))}
            </ul>

            <aside className={styles.catalogBanner} aria-label="Browse full catalog">
              <div className={styles.bannerLead}>
                <span className={styles.bannerIcon} aria-hidden="true">
                  <Icon name="search" />
                </span>
                <div>
                  <h2>Can’t find what you’re looking for?</h2>
                  <p>Try different keywords or browse our full course catalog.</p>
                </div>
              </div>
              <Link href="/courses" className={`vertex-button vertex-button--primary ${styles.browseButton}`}>
                Browse all courses <Icon name="arrow" />
              </Link>
            </aside>
          </>
        )}
      </section>
    </>
  );
}

function SearchResultCard({ result }: { result: SearchResult }) {
  const isVideo = result.kind === "video";
  const timestamp = isVideo ? formatTimestamp(result.startSeconds) : undefined;
  const title = isVideo ? result.chapterLabel ?? result.title : result.title;
  const points = result.keyPoints.slice(0, 3);
  const showModuleTitle = Boolean(result.moduleTitle && result.moduleTitle !== result.title);

  return (
    <article className={styles.card}>
      {isVideo ? (
        <div className={styles.videoThumb} aria-hidden="true">
          {result.poster && (
            <Image
              src={result.poster}
              alt=""
              fill
              sizes="(max-width: 840px) 92vw, 244px"
            />
          )}
          <span className={styles.playCircle}>
            <Icon name="play" solid />
          </span>
          <span className={styles.durationBadge}>{timestamp}</span>
        </div>
      ) : (
        <div className={styles.lessonPreview} aria-hidden="true">
          <span className={styles.lessonPreviewIcon}>
            {result.cover ? (
              <Image src={result.cover} alt="" fill sizes="28px" />
            ) : (
              <Icon name="document" />
            )}
          </span>
          {points.length > 0 ? (
            <ul className={styles.keyPoints}>
              {points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          ) : (
            <p className={styles.previewFallback}>{result.moduleTitle || result.courseTitle}</p>
          )}
        </div>
      )}

      <div className={styles.details}>
        <div className={styles.courseRow}>
          <span className={styles.courseIcon} aria-hidden="true">
            {result.cover ? (
              <Image src={result.cover} alt="" fill sizes="22px" />
            ) : (
              <Icon name="layers" />
            )}
          </span>
          <span>{result.courseTitle}</span>
        </div>

        <h2>
          <Link href={result.href} className={styles.cardLink} aria-label={isVideo ? `${title}, watch from ${timestamp}` : undefined}>
            {title}
          </Link>
        </h2>

        {result.description && <p className={styles.description}>{result.description}</p>}

        <div className={styles.placement}>
          {isVideo ? (
            <>
              <span className={styles.placementItem}>
                <Icon name="document" />
                Lesson {result.lessonNumber}{result.chapterLabel && <> · {result.title}</>}
              </span>
              {result.moduleTitle && (
                <>
                  <span aria-hidden="true">•</span>
                  <span className={styles.placementItem}>{result.moduleTitle}</span>
                </>
              )}
            </>
          ) : (
            <>
              <span className={styles.placementItem}>{moduleLabel(result.lessonNumber)}</span>
              {showModuleTitle && (
                <>
                  <span aria-hidden="true">•</span>
                  <span className={styles.placementItem}>{result.moduleTitle}</span>
                </>
              )}
            </>
          )}
        </div>
      </div>

      <div className={styles.aside}>
        <span className={styles.kindBadge}>{isVideo ? "VIDEO" : "LESSON"}</span>
        <span className={styles.actionCue} aria-hidden="true">
          {isVideo ? (
            <>
              <Icon name="play" />
              Watch from {timestamp}
              <Icon name="right" />
            </>
          ) : (
            <>
              View lesson
              <Icon name="external" />
              <Icon name="right" />
            </>
          )}
        </span>
      </div>
    </article>
  );
}
