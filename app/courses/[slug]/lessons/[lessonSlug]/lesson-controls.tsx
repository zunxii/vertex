"use client";

import Image from "next/image";
import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Icon } from "../../../../design-system/icons";
import styles from "./lesson.module.css";

export function LessonVideo({ title, src, poster }: { title: string; src?: string; poster?: string }) {
  const [playing, setPlaying] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);

  useLayoutEffect(() => {
    function stopPlayback() {
      // A hidden route can retain the player. Replace its document without adding a history entry.
      frameRef.current?.contentWindow?.location.replace("about:blank");
      setPlaying(false);
    }

    window.addEventListener("pagehide", stopPlayback);
    return () => {
      window.removeEventListener("pagehide", stopPlayback);
      stopPlayback();
    };
  }, []);

  return (
    <div id="lesson-player" className={styles.video}>
      {playing && src ? (
        <iframe
          ref={frameRef}
          src={src}
          title={`Video: ${title}`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={({ currentTarget: frame }) => {
            if (frame.hasAttribute("src") && frame.getClientRects().length > 0) {
              frame.focus({ preventScroll: true });
            }
          }}
        />
      ) : (
        <>
          {poster && <Image src={poster} alt="" fill sizes="(max-width: 760px) 95vw, 70vw" />}
          {src
            ? <button type="button" aria-label={`Play ${title}`} className={styles.play} onClick={() => setPlaying(true)}><Icon name="play" solid /></button>
            : <p className={styles.videoUnavailable}>Video unavailable</p>}
        </>
      )}
    </div>
  );
}

export function OutlineDisclosure({ children }: { children: ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();

  return (
    <>
      <button type="button" className={styles.outlineToggle} aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded((value) => !value)}>
        Course outline <Icon name="down" />
      </button>
      <div id={id} className={styles.outlineBody} data-expanded={expanded}>{children}</div>
    </>
  );
}

const tabs = ["Lesson Content", "Notes"] as const;

export function LessonTabs({ content, notes }: { content: ReactNode; notes: ReactNode }) {
  const [active, setActive] = useState(0);
  const id = useId();

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const keys: Record<string, number> = { ArrowLeft: 1 - index, ArrowRight: 1 - index, Home: 0, End: 1 };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    const nextTab = keys[event.key];
    setActive(nextTab);
    document.getElementById(`${id}-tab-${nextTab}`)?.focus();
  }

  return (
    <>
      <div className={styles.tabs} role="tablist" aria-label="Lesson details">
        {tabs.map((tab, index) => (
          <button
            key={tab}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-controls={`${id}-panel-${index}`}
            aria-selected={active === index}
            tabIndex={active === index ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={(event) => moveFocus(event, index)}
          >
            {tab}
          </button>
        ))}
      </div>
      {[content, notes].map((panel, index) => (
        <div
          key={tabs[index]}
          role="tabpanel"
          id={`${id}-panel-${index}`}
          aria-labelledby={`${id}-tab-${index}`}
          hidden={active !== index}
          tabIndex={0}
          className={styles.tabPanel}
        >
          {panel}
        </div>
      ))}
    </>
  );
}
